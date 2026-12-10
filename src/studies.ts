/**
 * Estudos públicos em português da BibleTalk.tv.
 *
 * Conteúdo: CC BY-NC-SA 4.0 — https://bibletalk.tv/pt/license
 * A API é somente leitura, sem chave e sem custo. O Worker consulta por livro
 * e capítulo, filtra o que realmente cita o livro e devolve poucos resultados.
 */

const SOURCE = "https://bibletalk.tv";
const LICENSE_URL = "https://bibletalk.tv/pt/license";

export interface Study {
	title: string;
	excerpt: string;
	verse: string;
	url: string;
}

export const studiesCredit = {
	name: "BibleTalk.tv",
	url: `${SOURCE}/pt`,
	license: "CC BY-NC-SA 4.0",
	licenseUrl: LICENSE_URL,
};

interface SearchItem {
	title?: unknown;
	slug?: unknown;
	excerpt?: unknown;
	bible_verse?: unknown;
}

function normalize(value: string): string {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase();
}

function text(value: unknown, maxLength: number): string {
	if (typeof value !== "string") return "";
	const clean = value.replace(/\s+/g, " ").trim();
	return clean.length > maxLength ? `${clean.slice(0, maxLength - 1)}…` : clean;
}

function excerptOf(value: unknown): string {
	return text(value, 180);
}

function studyUrl(title: string): string {
	return `${SOURCE}/pt/search/${encodeURIComponent(title)}`;
}

/** Busca estudos que citam o livro/capítulo; nunca lança erro para o app. */
export async function fetchStudies(
	bookName: string,
	chapter: number,
	fetcher: typeof fetch = fetch,
): Promise<Study[]> {
	const query = `${bookName} ${chapter}`;
	const endpoint = `${SOURCE}/pt/search/${encodeURIComponent(query)}.json`;

	try {
		const response = await fetcher(endpoint, {
			headers: { Accept: "application/json" },
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) return [];

		const body = (await response.json()) as { items?: SearchItem[] };
		const book = normalize(bookName);
		const chapterText = String(chapter);

		return (body.items ?? [])
			.map((item) => {
				const title = text(item.title, 120);
				const verse = text(item.bible_verse, 120);
				const excerpt = excerptOf(item.excerpt);
				if (!title || !verse || !normalize(verse).includes(book)) {
					return null;
				}
				const score =
					(new RegExp(`(^|\\D)${chapterText}(\\D|$)`).test(verse) ? 2 : 0) +
					(normalize(verse).includes(`${book} ${chapterText}`) ? 1 : 0);
				return { study: { title, verse, excerpt, url: studyUrl(title) }, score };
			})
			.filter((entry): entry is { study: Study; score: number } => entry !== null)
			.sort((left, right) => right.score - left.score)
			.slice(0, 5)
			.map((entry) => entry.study);
	} catch {
		return [];
	}
}
