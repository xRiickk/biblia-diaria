import rawBsl from "../data/bible.json" with { type: "json" };
import { DAILY_VERSES } from "./daily-verses";

export type TranslationId = "bsl" | "ara" | "arc";

export type TranslationInfo = {
	id: TranslationId;
	name: string;
	shortName: string;
	license: string;
	licenseUrl: string;
	source: string;
	year: number;
	available: boolean;
};

export const TRANSLATIONS: Record<TranslationId, Omit<TranslationInfo, "available">> = {
	bsl: {
		id: "bsl",
		name: "Bíblia Portuguesa Mundial",
		shortName: "BSL",
		license: "Domínio Público",
		licenseUrl: "https://ebible.org/Scriptures/details.php?id=porbrbsl",
		source: "https://bible.helloao.org/api/por_bsl/complete.simple.json",
		year: 2014,
	},
	ara: {
		id: "ara",
		name: "Almeida Revista e Atualizada",
		shortName: "ARA",
		license: "Domínio Público",
		licenseUrl: "https://www.biblia.com.br/licencas/ara",
		source: "https://github.com/thiagobodruk/biblia/tree/master/json/ara",
		year: 1993,
	},
	arc: {
		id: "arc",
		name: "Almeida Revista e Corrigida",
		shortName: "ARC",
		license: "Domínio Público",
		licenseUrl: "https://www.biblia.com.br/licencas/arc",
		source: "https://github.com/thiagobodruk/biblia/tree/master/json/arc",
		year: 2009,
	},
};

export const DEFAULT_TRANSLATION: TranslationId = "bsl";

export type Verse = {
	reference: string;
	text: string;
	book: string;
	bookId: string;
	chapter: number;
	verse: number;
	testament: "antigo" | "novo";
	heading?: string;
};

type RawVerse = [number, string] | [number, string, string];
type RawChapter = [number, RawVerse[]];

type RawBook = {
	id: string;
	name: string;
	order: number;
	testament: "antigo" | "novo";
	chapters: RawChapter[];
};

type Bible = {
	translation: {
		id: string;
		name: string;
		shortName: string;
		license: string;
		licenseUrl: string;
		source: string;
	};
	books: RawBook[];
};

type BibleData = {
	id: TranslationId;
	info: TranslationInfo;
	bible: Bible;
	allVerses: Verse[];
	dailyVerses: Verse[];
	searchCorpus: Array<{ verse: Verse; reference: string; haystack: string }>;
	books: Array<{
		id: string;
		name: string;
		order: number;
		testament: "antigo" | "novo";
		chapters: number;
	}>;
};

const bibleModules = (
	import.meta as unknown as {
		glob: (pattern: string, opts: { eager: boolean; import: string }) => Record<string, Bible>;
	}
).glob("../data/bible*.json", {
	eager: true,
	import: "default",
});

function moduleTranslationId(path: string): TranslationId | null {
	const match = path.match(/bible(?:_([a-z]+))?\.json$/i);
	const raw = (match?.[1] ?? "bsl").toLowerCase();
	if (raw === "bsl" || raw === "ara" || raw === "arc") {
		return raw;
	}
	return null;
}

function normalizeText(value: string): string {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase();
}

function buildBibleData(id: TranslationId, bible: Bible): BibleData {
	const allVerses: Verse[] = [];
	for (const book of bible.books) {
		for (const [chapterNumber, verses] of book.chapters) {
			for (const [number, text, heading] of verses) {
				if (!text.trim()) {
					continue;
				}
				allVerses.push({
					reference: `${book.name} ${chapterNumber}:${number}`,
					text,
					book: book.name,
					bookId: book.id,
					chapter: chapterNumber,
					verse: number,
					testament: book.testament,
					...(heading ? { heading } : {}),
				});
			}
		}
	}

	const byReference = new Map(
		allVerses.map((verse) => [`${verse.bookId}:${verse.chapter}:${verse.verse}`, verse]),
	);
	const dailyVerses = DAILY_VERSES.map(([bookId, chapter, verse]) =>
		byReference.get(`${bookId}:${chapter}:${verse}`),
	).filter((verse): verse is Verse => verse !== undefined);

	const meta = TRANSLATIONS[id];
	return {
		id,
		info: { ...meta, available: true },
		bible,
		allVerses,
		dailyVerses,
		searchCorpus: allVerses.map((verse) => ({
			verse,
			reference: normalizeText(verse.reference),
			haystack: normalizeText(`${verse.reference} ${verse.text}`),
		})),
		books: bible.books.map((book) => ({
			id: book.id,
			name: book.name,
			order: book.order,
			testament: book.testament,
			chapters: book.chapters.length,
		})),
	};
}

const loaded = new Map<TranslationId, BibleData>();
loaded.set("bsl", buildBibleData("bsl", rawBsl as Bible));

for (const [path, moduleBible] of Object.entries(bibleModules)) {
	const id = moduleTranslationId(path);
	if (!id || !moduleBible) continue;
	loaded.set(id, buildBibleData(id, moduleBible as Bible));
}

export function resolveTranslationId(value: unknown): TranslationId {
	if (typeof value === "string") {
		const normalized = value.trim().toLowerCase();
		if (
			(normalized === "bsl" || normalized === "ara" || normalized === "arc") &&
			loaded.has(normalized)
		) {
			return normalized;
		}
	}
	return DEFAULT_TRANSLATION;
}

function getData(translationId?: unknown): BibleData {
	const id = resolveTranslationId(translationId);
	return loaded.get(id) ?? loaded.get(DEFAULT_TRANSLATION)!;
}

export function getAvailableTranslations(): TranslationInfo[] {
	return (Object.keys(TRANSLATIONS) as TranslationId[]).map((id) => ({
		...TRANSLATIONS[id],
		available: loaded.has(id),
	}));
}

export function getTranslationInfo(translationId?: unknown): TranslationInfo {
	const data = getData(translationId);
	return data.info;
}

export const translation = getTranslationInfo(DEFAULT_TRANSLATION);
export const totalVerses = getData(DEFAULT_TRANSLATION).allVerses.length;

const SAO_PAULO_TIME_ZONE = "America/Sao_Paulo";

const calendarFormatter = new Intl.DateTimeFormat("en-CA", {
	timeZone: SAO_PAULO_TIME_ZONE,
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});

const utcDayFormatter = new Intl.DateTimeFormat("pt-BR", {
	timeZone: "UTC",
	weekday: "long",
	day: "numeric",
	month: "long",
});

/**
 * Dias desde 01/01/1970 no calendário de Brasília. O versículo vira à meia-noite
 * local, junto com o envio diário das 8h — assim o texto, a data exibida e o
 * arquivo de áudio preparado sempre falam do mesmo dia.
 */
function dayIndex(date: Date): number {
	const parts = calendarFormatter.formatToParts(date);
	const year = Number(parts.find((part) => part.type === "year")?.value);
	const month = Number(parts.find((part) => part.type === "month")?.value);
	const day = Number(parts.find((part) => part.type === "day")?.value);
	return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

/**
 * Versículo determinístico do dia, escolhido da lista curada em
 * daily-verses.ts (um por dia, na ordem da lista).
 */
export function verseForDate(date: Date, translationId?: unknown): Verse {
	const data = getData(translationId);
	return data.dailyVerses[dayIndex(date) % data.dailyVerses.length]!;
}

export function dailyVerseCount(translationId?: unknown): number {
	return getData(translationId).dailyVerses.length;
}

export function verseForToday(translationId?: unknown): Verse {
	return verseForDate(new Date(), translationId);
}

/** Posição do versículo do dia dentro da lista curada (1..dailyVerseCount). */
export function positionForDate(date: Date, translationId?: unknown): number {
	const data = getData(translationId);
	return (dayIndex(date) % data.dailyVerses.length) + 1;
}

export function totalVersesFor(translationId?: unknown): number {
	return getData(translationId).allVerses.length;
}

export function formatDatePtBr(date: Date): string {
	return new Intl.DateTimeFormat("pt-BR", {
		timeZone: SAO_PAULO_TIME_ZONE,
		weekday: "long",
		day: "numeric",
		month: "long",
	}).format(date);
}

export type DailyVerse = {
	date: string;
	label: string;
	verse: Verse;
	position: number;
};

/** Histórico recente, do dia atual para trás (o primeiro item é hoje). */
export function recentVerses(days = 7, now = new Date(), translationId?: unknown): DailyVerse[] {
	const data = getData(translationId);
	const total = Math.min(Math.max(Math.trunc(days), 1), 30);
	const today = dayIndex(now);
	return Array.from({ length: total }, (_, offset) => {
		const index = today - offset;
		const date = new Date(index * 86_400_000);
		return {
			date: date.toISOString().slice(0, 10),
			label: utcDayFormatter.format(date),
			verse: data.dailyVerses[index % data.dailyVerses.length]!,
			position: (index % data.dailyVerses.length) + 1,
		};
	});
}

/** Busca por palavras ou referência, sem diferenciar maiúsculas e acentos. */
export function searchVerses(rawQuery: string, limit = 30, translationId?: unknown) {
	const data = getData(translationId);
	const terms = normalizeText(rawQuery).split(/\s+/).filter(Boolean);
	if (!terms.length) {
		return { total: 0, results: [] as Verse[] };
	}

	const max = Math.min(Math.max(Math.trunc(limit), 1), 50);
	const references: Verse[] = [];
	const texts: Verse[] = [];
	let total = 0;

	for (const entry of data.searchCorpus) {
		if (!terms.every((term) => entry.haystack.includes(term))) {
			continue;
		}
		total++;
		const isReference = terms.every((term) => entry.reference.includes(term));
		(isReference ? references : texts).push(entry.verse);
	}

	return { total, results: [...references, ...texts].slice(0, max) };
}

export function listBooks(translationId?: unknown) {
	return getData(translationId).books;
}

/**
 * Bíblia completa no formato compacto original, para o aparelho guardar
 * e ler/buscar offline. ~4,2 MB de JSON (~1,3 MB comprimido).
 */
export function getOfflineBible(translationId?: unknown) {
	const data = getData(translationId);
	return { translation: data.info, books: data.bible.books };
}

/** Um versículo pelo endereço (livro, capítulo, número), ou undefined. */
export function getVerse(
	bookId: string,
	chapterNumber: number,
	verseNumber: number,
	translationId?: unknown,
): Verse | undefined {
	const data = getData(translationId);
	return data.allVerses.find(
		(verse) =>
			verse.bookId === bookId && verse.chapter === chapterNumber && verse.verse === verseNumber,
	);
}

export function getChapter(bookId: string, chapterNumber: number, translationId?: unknown) {
	const data = getData(translationId);
	const book = data.bible.books.find((item) => item.id === bookId);
	if (!book) {
		return undefined;
	}

	const chapter = book.chapters.find(([number]) => number === chapterNumber);
	if (!chapter) {
		return undefined;
	}

	return {
		book: {
			id: book.id,
			name: book.name,
			testament: book.testament,
			order: book.order,
		},
		chapter: chapterNumber,
		chapters: book.chapters.length,
		verses: chapter[1]
			.filter(([, text]) => text.trim())
			.map(([number, text, heading]) => ({
				number,
				text,
				...(heading ? { heading } : {}),
			})),
	};
}
