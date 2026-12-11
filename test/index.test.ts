import { SELF } from "cloudflare:test";
import { expect, it } from "vite-plus/test";
import { fetchStudies } from "../src/studies.ts";
import { DAILY_VERSES } from "../src/daily-verses.ts";
import { BIBLE_STORIES } from "../src/stories.ts";
import { DEVOTIONAL_DAYS, DEVOTIONAL_PARTS } from "../src/devotional.ts";
import { readingPlans } from "../src/plans.ts";
import {
	getChapter,
	listBooks,
	recentVerses,
	searchVerses,
	totalVerses,
	verseForDate,
	verseForToday,
} from "../src/verses.ts";

it("escolhe o mesmo versículo para o mesmo dia", () => {
	const first = verseForDate(new Date("2026-11-29T12:00:00Z"));
	const second = verseForDate(new Date("2026-11-29T23:59:00Z"));
	expect(first).toEqual(second);
	expect(first.reference).toBeTruthy();
	expect(first.text.length).toBeGreaterThan(0);
});

it("lista a semana no calendário de Brasília, começando hoje", () => {
	const history = recentVerses(7, new Date("2026-12-02T15:00:00Z"));
	expect(history).toHaveLength(7);
	expect(history[0]!.date).toBe("2026-12-02");
	expect(history[0]!.verse).toEqual(verseForDate(new Date("2026-12-02T15:00:00Z")));
	expect(new Set(history.map((item) => item.date)).size).toBe(7);

	// 01:00 UTC do dia 3 ainda é 22:00 do dia 2 em Brasília.
	const late = recentVerses(1, new Date("2026-12-03T01:00:00Z"));
	expect(late[0]!.date).toBe("2026-12-02");
});

it("aponta cada versículo do dia curado para um versículo que existe", () => {
	expect(DAILY_VERSES.length).toBeGreaterThanOrEqual(200);
	const seen = new Set<string>();
	for (const [bookId, chapterNumber, verseNumber] of DAILY_VERSES) {
		const key = `${bookId}:${chapterNumber}:${verseNumber}`;
		expect(seen.has(key), `duplicado: ${key}`).toBe(false);
		seen.add(key);
		const chapter = getChapter(bookId, chapterNumber);
		expect(chapter, key).toBeTruthy();
		expect(
			chapter!.verses.some((verse) => verse.number === verseNumber),
			key,
		).toBe(true);
	}
});

it("busca versículos sem diferenciar acentos e maiúsculas", () => {
	const withAccent = searchVerses("coração");
	const withoutAccent = searchVerses("coracao");
	expect(withAccent.total).toBeGreaterThan(0);
	expect(withAccent.total).toBe(withoutAccent.total);
	expect(withAccent.results[0]!.text.toLowerCase()).toContain("cora");
});

it("coloca a referência exata antes das menções no texto", () => {
	const { results } = searchVerses("joao 3:16");
	expect(results[0]!.reference).toBe("João 3:16");
});

it("aponta cada história para um versículo que existe", () => {
	expect(BIBLE_STORIES.length).toBeGreaterThanOrEqual(10);
	const ids = new Set(BIBLE_STORIES.map((story) => story.id));
	expect(ids.size).toBe(BIBLE_STORIES.length);

	for (const story of BIBLE_STORIES) {
		const chapter = getChapter(story.bookId, story.chapter);
		expect(chapter, `${story.title} → ${story.reference}`).toBeTruthy();
		expect(story.reference).toBe(`${chapter!.book.name} ${story.chapter}:${story.verse}`);
		expect(chapter!.verses.some((verse) => verse.number === story.verse)).toBe(true);
	}
});

it("serve as histórias pela API", async () => {
	const response = await SELF.fetch("https://example.com/api/stories");
	expect(response.status).toBe(200);
	const body = (await response.json()) as {
		stories: Array<{ id: string; title: string; art: string }>;
	};
	expect(body.stories).toHaveLength(BIBLE_STORIES.length);
	expect(body.stories[0]!.title).toBeTruthy();
	expect(body.stories[0]!.art).toContain("<");
});

it("monta o devocional com 30 dias em 4 partes, sem buracos", () => {
	expect(DEVOTIONAL_DAYS).toHaveLength(30);
	expect(DEVOTIONAL_PARTS).toHaveLength(4);
	expect(DEVOTIONAL_PARTS.map((part) => [part.from, part.to])).toEqual([
		[1, 8],
		[9, 15],
		[16, 23],
		[24, 30],
	]);
	DEVOTIONAL_DAYS.forEach((day, index) => {
		expect(day.day).toBe(index + 1);
		const part = DEVOTIONAL_PARTS.find((item) => item.id === day.partId);
		expect(part, `dia ${day.day}`).toBeTruthy();
		expect(day.day).toBeGreaterThanOrEqual(part!.from);
		expect(day.day).toBeLessThanOrEqual(part!.to);
		expect(day.title.length).toBeGreaterThan(0);
		expect(day.reflection.length).toBeGreaterThan(120);
		expect(day.prayer.length).toBeGreaterThan(20);
	});
});

it("aponta cada dia do devocional para um versículo que existe, sem repetir", () => {
	const seen = new Set<string>();
	for (const day of DEVOTIONAL_DAYS) {
		const key = `${day.bookId}:${day.chapter}:${day.verse}`;
		expect(seen.has(key), `duplicado: dia ${day.day} → ${key}`).toBe(false);
		seen.add(key);
		const chapter = getChapter(day.bookId, day.chapter);
		expect(chapter, `dia ${day.day} → ${key}`).toBeTruthy();
		expect(
			chapter!.verses.some((verse) => verse.number === day.verse && verse.text.trim()),
			`dia ${day.day} → ${key}`,
		).toBe(true);
	}
});

it("serve o devocional pela API com o texto do versículo", async () => {
	const response = await SELF.fetch("https://example.com/api/devotional");
	expect(response.status).toBe(200);
	const body = (await response.json()) as {
		title: string;
		parts: Array<{ id: string; title: string }>;
		days: Array<{
			day: number;
			title: string;
			reflection: string;
			prayer: string;
			verse: { reference: string; text: string; bookId: string } | null;
		}>;
	};
	expect(body.title).toBe("A Palavra que ilumina o dia");
	expect(body.parts).toHaveLength(4);
	expect(body.days).toHaveLength(30);
	expect(body.days[0]!.verse?.reference).toBe("Salmos 119:105");
	expect(body.days[0]!.verse?.text).toContain("lâmpada");
	expect(body.days[29]!.day).toBe(30);
	for (const day of body.days) {
		expect(day.verse?.text.length, `dia ${day.day}`).toBeGreaterThan(0);
		expect(day.reflection.length).toBeGreaterThan(0);
		expect(day.prayer.length).toBeGreaterThan(0);
	}
});

it("importou os 66 livros canônicos, de Gênesis a Apocalipse", () => {
	const books = listBooks();
	expect(books).toHaveLength(66);
	expect(books[0]!.name).toBe("Gênesis");
	expect(books.at(-1)!.name).toBe("Apocalipse");
	expect(totalVerses).toBe(31_098);
});

it("busca um capítulo pelo ID do livro", () => {
	const chapter = getChapter("GEN", 1);
	expect(chapter?.book.name).toBe("Gênesis");
	expect(chapter?.verses).toHaveLength(31);
	expect(chapter?.verses[0]!.text.length).toBeGreaterThan(0);
});

it("expõe o versículo do dia pela API", async () => {
	const response = await SELF.fetch("https://example.com/api/verse");
	expect(response.status).toBe(200);

	const body = (await response.json()) as {
		date: string;
		verse: { reference: string; text: string };
		position: number;
		total: number;
		translation: { id: string; shortName: string };
	};
	expect(body.date).toBeTruthy();
	expect(body.verse.reference).toBeTruthy();
	expect(body.verse.text).toBeTruthy();
	expect(body.position).toBeGreaterThanOrEqual(1);
	expect(body.total).toBe(31_098);
	expect(body.translation.id).toBe("bsl");
});

it("expõe traduções e faz fallback para BSL quando tradução não existe", async () => {
	const list = await SELF.fetch("https://example.com/api/bible/translations");
	expect(list.status).toBe(200);
	const listBody = (await list.json()) as {
		default: string;
		translations: Array<{ id: string; available: boolean }>;
	};
	expect(listBody.default).toBe("bsl");
	expect(listBody.translations.some((t) => t.id === "bsl" && t.available)).toBe(true);

	const response = await SELF.fetch("https://example.com/api/verse?translation=naoexiste");
	expect(response.status).toBe(200);
	const body = (await response.json()) as { translation: { id: string } };
	expect(body.translation.id).toBe("bsl");
});

it("expõe o histórico da semana pela API", async () => {
	const response = await SELF.fetch("https://example.com/api/verse");
	expect(response.status).toBe(200);
	const body = (await response.json()) as {
		history: Array<{ date: string; verse: { reference: string } }>;
	};
	expect(body.history).toHaveLength(7);
	expect(body.history[0]!.verse.reference).toBeTruthy();
	expect(body.history[1]!.date).not.toBe(body.history[0]!.date);
});

it("busca na Bíblia pela API e rejeita consultas curtas", async () => {
	const response = await SELF.fetch("https://example.com/api/bible/search?q=coracao");
	expect(response.status).toBe(200);
	const body = (await response.json()) as {
		total: number;
		results: Array<{ reference: string; text: string }>;
		translation: { id: string };
	};
	expect(body.total).toBeGreaterThan(0);
	expect(body.results[0]!.reference).toBeTruthy();
	expect(body.translation.id).toBe("bsl");

	const short = await SELF.fetch("https://example.com/api/bible/search?q=a");
	expect(short.status).toBe(400);
});

it("expõe a lista de livros e os capítulos pela API", async () => {
	const books = await SELF.fetch("https://example.com/api/bible/books");
	const bookList = (await books.json()) as { books: unknown[]; translation: { id: string } };
	expect(bookList.books).toHaveLength(66);
	expect(bookList.translation.id).toBe("bsl");

	const chapter = await SELF.fetch("https://example.com/api/bible/chapter?book=REV&chapter=22");
	expect(chapter.status).toBe(200);
	const data = (await chapter.json()) as {
		book: { name: string };
		verses: unknown[];
		translation: { id: string };
	};
	expect(data.book.name).toBe("Apocalipse");
	expect(data.verses.length).toBeGreaterThan(0);
	expect(data.translation.id).toBe("bsl");
});

it("filtra estudos públicos que citam o livro e o capítulo", async () => {
	const originalFetch = globalThis.fetch;
	globalThis.fetch = async (input: RequestInfo | URL) => {
		const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
		expect(url).toContain("bibletalk.tv/pt/search/");
		return Response.json({
			items: [
				{ title: "A Criação", excerpt: "Deus cria o céu e a terra.", bible_verse: "Gênesis 1:1" },
				{ title: "O Dilúvio", excerpt: "Noé constrói a arca.", bible_verse: "Gênesis 6:13" },
				{ title: "Outro estudo", excerpt: "Tema diferente.", bible_verse: "Êxodo 2:1" },
			],
		});
	};

	try {
		const studies = await fetchStudies("Gênesis", 1);
		expect(studies).toHaveLength(2);
		expect(studies[0]!.verse).toBe("Gênesis 1:1");
		expect(studies[0]!.url).toContain("bibletalk.tv");
	} finally {
		globalThis.fetch = originalFetch;
	}
});

it("rejeita parâmetros inválidos na rota de estudos", async () => {
	const response = await SELF.fetch("https://example.com/api/studies?book=XXX&chapter=1");
	expect(response.status).toBe(400);
});

it("rejeita todas as vozes antigas, deixando apenas Matilda", async () => {
	for (const voice of ["qualquer", "sarah", "adam", "antoni", "roger"]) {
		const response = await SELF.fetch(`https://example.com/api/tts?voice=${voice}`);
		expect(response.status).toBe(400);
	}
});

it("avisa quando a voz online exige plano pago", async () => {
	const originalFetch = globalThis.fetch;
	globalThis.fetch = async () =>
		new Response(JSON.stringify({ detail: { code: "paid_plan_required" } }), {
			status: 402,
			headers: { "Content-Type": "application/json" },
		});

	try {
		const response = await SELF.fetch("https://example.com/api/tts?voice=matilda");
		expect(response.status).toBe(502);
		const body = (await response.json()) as { error: string };
		expect(body.error).toContain("plano pago");
	} finally {
		globalThis.fetch = originalFetch;
	}
});

it("gera o áudio online em MP3 e reaproveita o cache do dia", async () => {
	const originalFetch = globalThis.fetch;
	let calls = 0;

	globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
		calls += 1;
		const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
		expect(url).toContain("api.elevenlabs.io/v1/text-to-speech/XrExE9yKIg1WjnnlVkGX");
		const headers = new Headers(init?.headers);
		expect(headers.get("xi-api-key")).toBeTruthy();
		expect(headers.get("accept")).toBe("audio/mpeg");

		const rawBody = typeof init?.body === "string" ? init.body : "{}";
		const body = JSON.parse(rawBody) as { model_id: string; text: string };
		expect(body.model_id).toBe("eleven_multilingual_v2");
		expect(body.text).toContain(verseForToday().text.slice(0, 20));

		return new Response(new Uint8Array([0x49, 0x44, 0x33, 0x04]), {
			status: 200,
			headers: { "Content-Type": "audio/mpeg" },
		});
	};

	try {
		const first = await SELF.fetch("https://example.com/api/tts?voice=matilda");
		expect(first.status).toBe(200);
		expect(first.headers.get("content-type")).toContain("audio/mpeg");
		expect(first.headers.get("x-tts-cache")).toBe("miss");
		expect((await first.arrayBuffer()).byteLength).toBeGreaterThan(0);

		const second = await SELF.fetch("https://example.com/api/tts?voice=matilda");
		expect(second.status).toBe(200);
		expect(second.headers.get("x-tts-cache")).toBe("hit");
		expect(calls).toBe(1);
	} finally {
		globalThis.fetch = originalFetch;
	}
});

it("gera e devolve a chave pública VAPID", async () => {
	const response = await SELF.fetch("https://example.com/api/vapid");
	expect(response.status).toBe(200);

	const body = (await response.json()) as { publicKey: string };
	expect(body.publicKey.length).toBeGreaterThan(80);
});

it("serve a Bíblia completa para download offline", async () => {
	const response = await SELF.fetch("https://example.com/api/bible/offline");
	expect(response.status).toBe(200);
	expect(response.headers.get("cache-control")).toContain("max-age=");
	const body = (await response.json()) as {
		translation: { id: string };
		books: Array<{ id: string; name: string; chapters: Array<[number, unknown[]]> }>;
	};
	expect(body.translation.id).toBe("bsl");
	expect(body.books).toHaveLength(66);
	expect(body.books[0]!.name).toBe("Gênesis");
	expect(body.books.at(-1)!.name).toBe("Apocalipse");
	const chapters = body.books.reduce((sum, book) => sum + book.chapters.length, 0);
	expect(chapters).toBe(1189);
});

it("aponta cada leitura de cada plano para um capítulo que existe", () => {
	const plans = readingPlans();
	const ids = new Set(plans.map((plan) => plan.id));
	expect(ids.size).toBe(plans.length);
	// Os planos de 7 dias originais continuam, com os mesmos ids.
	for (const id of ["panorama", "salmos", "jesus", "sabedoria", "paulo"]) {
		const plan = plans.find((item) => item.id === id);
		expect(plan, id).toBeTruthy();
		expect(plan!.days).toHaveLength(7);
	}
	for (const plan of plans) {
		expect(plan.title.length, plan.id).toBeGreaterThan(0);
		expect(plan.meta.length, plan.id).toBeGreaterThan(0);
		for (const [index, day] of plan.days.entries()) {
			expect(day.readings.length, `${plan.id} dia ${index + 1}`).toBeGreaterThan(0);
			for (const reading of day.readings) {
				const chapter = getChapter(reading.bookId, reading.chapter);
				expect(
					chapter,
					`${plan.id} dia ${index + 1} → ${reading.bookId} ${reading.chapter}`,
				).toBeTruthy();
				expect(chapter!.verses.length).toBeGreaterThan(0);
			}
		}
	}
});

it("distribui o Novo Testamento inteiro em 90 dias equilibrados", () => {
	const plan = readingPlans().find((item) => item.id === "novo-testamento-90")!;
	expect(plan.days).toHaveLength(90);
	const readings = plan.days.flatMap((day) => day.readings);
	expect(readings).toHaveLength(260);
	// Sem repetir nem pular: exatamente os capítulos do NT, em ordem.
	const expected = listBooks()
		.filter((book) => book.testament === "novo")
		.flatMap((book) =>
			Array.from({ length: book.chapters }, (_, index) => `${book.id}:${index + 1}`),
		);
	expect(readings.map((reading) => `${reading.bookId}:${reading.chapter}`)).toEqual(expected);
	for (const day of plan.days) {
		expect(day.readings.length).toBeGreaterThanOrEqual(2);
		expect(day.readings.length).toBeLessThanOrEqual(3);
	}
});

it("fecha Salmos e Provérbios em 30 dias e acompanha o devocional sem repetir o capítulo do dia", () => {
	const plans = readingPlans();

	const monthly = plans.find((item) => item.id === "salmos-proverbios-30")!;
	expect(monthly.days).toHaveLength(30);
	const psalms = monthly.days.flatMap((day) =>
		day.readings.filter((reading) => reading.bookId === "PSA").map((reading) => reading.chapter),
	);
	const proverbs = monthly.days.flatMap((day) =>
		day.readings.filter((reading) => reading.bookId === "PRO").map((reading) => reading.chapter),
	);
	expect([...psalms].sort((a, b) => a - b)).toEqual(
		Array.from({ length: 150 }, (_, index) => index + 1),
	);
	expect([...proverbs].sort((a, b) => a - b)).toEqual(
		Array.from({ length: 31 }, (_, index) => index + 1),
	);
	expect(monthly.days[0]!.readings.map((reading) => reading.chapter)).toEqual([
		1, 31, 61, 91, 121, 1,
	]);

	const companion = plans.find((item) => item.id === "devocional-30")!;
	expect(companion.days).toHaveLength(30);
	companion.days.forEach((day, index) => {
		expect(day.readings).toHaveLength(1);
		const devotional = DEVOTIONAL_DAYS[index]!;
		const reading = day.readings[0]!;
		expect(
			reading.bookId === devotional.bookId && reading.chapter === devotional.chapter,
			`dia ${index + 1} repete o capítulo do devocional`,
		).toBe(false);
		const part = DEVOTIONAL_PARTS.find((item) => item.id === devotional.partId)!;
		expect(day.title).toContain(part.title);
	});
});

it("serve os planos pela API", async () => {
	const response = await SELF.fetch("https://example.com/api/plans");
	expect(response.status).toBe(200);
	const body = (await response.json()) as {
		plans: Array<{ id: string; days: Array<{ readings: unknown[] }> }>;
	};
	expect(body.plans.map((plan) => plan.id)).toEqual(readingPlans().map((plan) => plan.id));
	expect(body.plans[0]!.days).toHaveLength(30);
});
