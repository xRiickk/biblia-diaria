import type { PushSubscription } from "@block65/webcrypto-web-push";
import {
	DEFAULT_TRANSLATION,
	formatDatePtBr,
	getAvailableTranslations,
	getChapter,
	getOfflineBible,
	getTranslationInfo,
	getVerse,
	listBooks,
	positionForDate,
	recentVerses,
	resolveTranslationId,
	searchVerses,
	totalVersesFor,
	verseForToday,
} from "./verses";
import { BIBLE_STORIES } from "./stories";
import { DEVOTIONAL, DEVOTIONAL_DAYS, DEVOTIONAL_PARTS } from "./devotional";
import { fetchStudies, studiesCredit } from "./studies";
import { readingPlans } from "./plans";
import { getVapidKeys, sendPush } from "./webpush";

const SUBSCRIPTION_PREFIX = "sub:";
const TTS_PREFIX = "tts:v2:";
const ELEVENLABS_MODEL = "eleven_multilingual_v2";
const ONLINE_VOICES = new Map([["matilda", "XrExE9yKIg1WjnnlVkGX"]]);

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
	return Response.json(data, {
		status,
		headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders },
	});
}

function getRequestedTranslation(request: Request) {
	const url = new URL(request.url);
	return resolveTranslationId(url.searchParams.get("translation"));
}

async function subscriptionKey(endpoint: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint));
	const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(
		"",
	);
	return `${SUBSCRIPTION_PREFIX}${hex}`;
}

function isValidSubscription(value: unknown): value is PushSubscription {
	if (typeof value !== "object" || value === null) {
		return false;
	}
	const candidate = value as Partial<PushSubscription>;
	return (
		typeof candidate.endpoint === "string" &&
		candidate.endpoint.startsWith("https://") &&
		typeof candidate.keys === "object" &&
		candidate.keys !== null &&
		typeof candidate.keys.auth === "string" &&
		typeof candidate.keys.p256dh === "string"
	);
}

function bytesToBase64(bytes: Uint8Array): string {
	let binary = "";
	for (let index = 0; index < bytes.length; index += 0x8000) {
		binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
	}
	return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
	const binary = atob(base64);
	return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function elevenLabsError(status: number, detail: string): string {
	const text = detail.toLowerCase();
	if (status === 401 || status === 403 || text.includes("api key")) {
		return "Chave da ElevenLabs inválida ou sem permissão. Configure ELEVENLABS_API_KEY.";
	}
	if (status === 429 || text.includes("credit") || text.includes("quota")) {
		return "Créditos da ElevenLabs esgotados. Use a voz do celular ou adicione créditos.";
	}
	if (status === 402 || text.includes("paid_plan_required")) {
		return "A voz online exige plano pago da ElevenLabs. Use a voz do celular.";
	}
	if (status === 422 || text.includes("voice")) {
		return "Essa voz não está disponível na conta da ElevenLabs.";
	}
	return "Não foi possível gerar a voz online agora.";
}

/**
 * Gera (ou reaproveita do cache) o áudio online do versículo do dia.
 * Só aceita a voz fixa Matilda e nunca recebe texto do cliente: o texto é
 * sempre o versículo determinístico do dia, para evitar uso indevido dos créditos.
 */
async function handleTts(request: Request, env: Env): Promise<Response> {
	const voice = new URL(request.url).searchParams.get("voice") ?? "matilda";
	const elevenVoiceId = ONLINE_VOICES.get(voice);
	if (!elevenVoiceId) {
		return json({ error: "Voz online inválida." }, 400);
	}
	if (!env.ELEVENLABS_API_KEY) {
		return json({ error: "Chave da ElevenLabs não configurada no servidor." }, 500);
	}

	// TTS usa tradução padrão para manter cache estável.
	const verse = verseForToday(DEFAULT_TRANSLATION);
	const cacheKey = `${TTS_PREFIX}${verse.bookId}:${verse.chapter}:${verse.verse}:${voice}`;
	const headers = {
		"Content-Type": "audio/mpeg",
		"Cache-Control": "private, max-age=86400",
	};

	const cached = await env.SUBS.get(cacheKey);
	if (cached) {
		return new Response(base64ToBytes(cached), {
			headers: { ...headers, "X-TTS-Cache": "hit" },
		});
	}

	try {
		const response = await fetch(
			`https://api.elevenlabs.io/v1/text-to-speech/${elevenVoiceId}?output_format=mp3_44100_128`,
			{
				method: "POST",
				headers: {
					"xi-api-key": env.ELEVENLABS_API_KEY,
					"Content-Type": "application/json",
					Accept: "audio/mpeg",
				},
				body: JSON.stringify({
					text: `${verse.text} — ${verse.reference}`,
					model_id: ELEVENLABS_MODEL,
					voice_settings: {
						stability: 0.55,
						similarity_boost: 0.8,
						style: 0.15,
						use_speaker_boost: true,
						speed: 0.95,
					},
				}),
			},
		);

		if (!response.ok) {
			const detail = await response.text();
			console.warn(
				JSON.stringify({
					event: "tts_error",
					voice,
					status: response.status,
					message: detail.slice(0, 300),
				}),
			);
			return json({ error: elevenLabsError(response.status, detail) }, 502);
		}

		const bytes = new Uint8Array(await response.arrayBuffer());
		if (!bytes.byteLength) {
			throw new Error("O serviço de voz devolveu um áudio vazio.");
		}

		// O versículo muda à meia-noite UTC; 24h evita pagar pelo mesmo áudio.
		await env.SUBS.put(cacheKey, bytesToBase64(bytes), { expirationTtl: 86_400 });
		return new Response(bytes, {
			headers: { ...headers, "X-TTS-Cache": "miss" },
		});
	} catch (error) {
		console.warn(
			JSON.stringify({
				event: "tts_error",
				voice,
				message: error instanceof Error ? error.message : String(error),
			}),
		);
		return json({ error: "Não foi possível gerar a voz online agora." }, 502);
	}
}

async function handleSubscribe(request: Request, env: Env): Promise<Response> {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: "JSON inválido." }, 400);
	}

	if (!isValidSubscription(body)) {
		return json({ error: "Inscrição inválida." }, 400);
	}

	await env.SUBS.put(await subscriptionKey(body.endpoint), JSON.stringify(body));
	console.info(JSON.stringify({ event: "subscribe", endpoint: body.endpoint }));
	return json({ ok: true });
}

async function handleUnsubscribe(request: Request, env: Env): Promise<Response> {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: "JSON inválido." }, 400);
	}

	const endpoint =
		typeof body === "object" && body !== null
			? (body as { endpoint?: unknown }).endpoint
			: undefined;

	if (typeof endpoint !== "string") {
		return json({ error: "Endpoint obrigatório." }, 400);
	}

	await env.SUBS.delete(await subscriptionKey(endpoint));
	return json({ ok: true });
}

async function sendDailyVerse(env: Env): Promise<void> {
	const verse = verseForToday(DEFAULT_TRANSLATION);
	const keys = await getVapidKeys(env.SUBS);
	const payload = {
		title: `LUME — Versículo do dia — ${verse.reference}`,
		body: verse.text,
		icon: "/icons/icon-192.png",
		badge: "/icons/icon-192.png",
		tag: "versiculo-diario",
		data: { url: "/", book: verse.bookId, chapter: verse.chapter, verse: verse.verse },
	};

	let cursor: string | undefined;
	let sent = 0;
	let removed = 0;

	do {
		const page = await env.SUBS.list({ prefix: SUBSCRIPTION_PREFIX, cursor });
		for (const item of page.keys) {
			const subscription = await env.SUBS.get<PushSubscription>(item.name, "json");
			if (!subscription) {
				continue;
			}
			try {
				const status = await sendPush(subscription, payload, keys, env.VAPID_SUBJECT);
				if (status === 410 || status === 404) {
					await env.SUBS.delete(item.name);
					removed++;
				} else if (status >= 200 && status < 300) {
					sent++;
				}
			} catch (error) {
				console.warn(
					JSON.stringify({
						event: "push_error",
						key: item.name,
						message: error instanceof Error ? error.message : String(error),
					}),
				);
			}
		}
		cursor = page.list_complete ? undefined : page.cursor;
	} while (cursor);

	console.info(
		JSON.stringify({
			event: "daily_push",
			reference: verse.reference,
			sent,
			removed,
		}),
	);
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const { pathname } = new URL(request.url);

		if (pathname === "/api/bible/translations" && request.method === "GET") {
			return json({
				default: DEFAULT_TRANSLATION,
				translations: getAvailableTranslations(),
			});
		}

		if (pathname === "/api/verse" && request.method === "GET") {
			const translationId = getRequestedTranslation(request);
			const now = new Date();
			return json({
				date: formatDatePtBr(now),
				verse: verseForToday(translationId),
				position: positionForDate(now, translationId),
				total: totalVersesFor(translationId),
				history: recentVerses(7, now, translationId),
				translation: getTranslationInfo(translationId),
			});
		}

		if (pathname === "/api/bible/books" && request.method === "GET") {
			const translationId = getRequestedTranslation(request);
			return json({
				translation: getTranslationInfo(translationId),
				books: listBooks(translationId),
			});
		}

		if (pathname === "/api/bible/offline" && request.method === "GET") {
			// Download único para uso offline; o service worker guarda no
			// aparelho (cache-first) e o cliente lê/busca localmente.
			return json(getOfflineBible(getRequestedTranslation(request)), 200, {
				"Cache-Control": "public, max-age=604800",
			});
		}

		if (pathname === "/api/bible/search" && request.method === "GET") {
			const translationId = getRequestedTranslation(request);
			const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
			if (query.length < 2) {
				return json({ error: "Digite pelo menos 2 caracteres." }, 400);
			}
			if (query.length > 80) {
				return json({ error: "Busca muito longa." }, 400);
			}
			const { total, results } = searchVerses(query, 30, translationId);
			return json({
				query,
				total,
				results,
				translation: getTranslationInfo(translationId),
			});
		}

		if (pathname === "/api/plans" && request.method === "GET") {
			return json({ plans: readingPlans() });
		}

		if (pathname === "/api/stories" && request.method === "GET") {
			return json({ stories: BIBLE_STORIES });
		}

		if (pathname === "/api/devotional" && request.method === "GET") {
			const translationId = getRequestedTranslation(request);
			return json({
				...DEVOTIONAL,
				parts: DEVOTIONAL_PARTS,
				days: DEVOTIONAL_DAYS.map((day) => ({
					day: day.day,
					partId: day.partId,
					title: day.title,
					reflection: day.reflection,
					prayer: day.prayer,
					verse: getVerse(day.bookId, day.chapter, day.verse, translationId),
				})),
				translation: getTranslationInfo(translationId),
			});
		}

		if (pathname === "/api/bible/chapter" && request.method === "GET") {
			const url = new URL(request.url);
			const translationId = resolveTranslationId(url.searchParams.get("translation"));
			const bookId = url.searchParams.get("book");
			const chapterNumber = Number(url.searchParams.get("chapter"));
			const chapter =
				bookId && Number.isInteger(chapterNumber)
					? getChapter(bookId, chapterNumber, translationId)
					: undefined;
			return chapter
				? json({ ...chapter, translation: getTranslationInfo(translationId) })
				: json({ error: "Capítulo não encontrado." }, 404);
		}

		if (pathname === "/api/studies" && request.method === "GET") {
			const url = new URL(request.url);
			const translationId = resolveTranslationId(url.searchParams.get("translation"));
			const bookId = url.searchParams.get("book");
			const chapterNumber = Number(url.searchParams.get("chapter"));
			const book = listBooks(translationId).find((item) => item.id === bookId);
			if (!book || !Number.isInteger(chapterNumber) || chapterNumber < 1) {
				return json({ error: "Livro ou capítulo inválido." }, 400);
			}
			return json({
				studies: await fetchStudies(book.name, chapterNumber),
				credit: studiesCredit,
				translation: getTranslationInfo(translationId),
			});
		}

		if (pathname === "/api/tts" && request.method === "GET") {
			return handleTts(request, env);
		}

		if (pathname === "/api/vapid" && request.method === "GET") {
			const keys = await getVapidKeys(env.SUBS);
			return json({ publicKey: keys.publicKey });
		}

		if (pathname === "/api/subscribe" && request.method === "POST") {
			return handleSubscribe(request, env);
		}

		if (pathname === "/api/unsubscribe" && request.method === "POST") {
			return handleUnsubscribe(request, env);
		}

		if (pathname === "/api/send-test" && request.method === "POST") {
			if (request.headers.get("x-admin-token") !== env.ADMIN_TOKEN) {
				return json({ error: "Não autorizado." }, 401);
			}
			await sendDailyVerse(env);
			return json({ ok: true });
		}

		return json({ error: "Não encontrado." }, 404);
	},

	async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
		await sendDailyVerse(env);
	},
} satisfies ExportedHandler<Env>;
