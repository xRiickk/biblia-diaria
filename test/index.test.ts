import { SELF } from "cloudflare:test";
import { expect, it } from "vite-plus/test";
import { fetchStudies } from "../src/studies.ts";
import { DAILY_VERSES } from "../src/daily-verses.ts";
import { BIBLE_STORIES } from "../src/stories.ts";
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
