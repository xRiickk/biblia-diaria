import { listBooks } from "./verses";

export type PlanReading = {
	bookId: string;
	chapter: number;
};

export type PlanDay = {
	title: string;
	readings: PlanReading[];
};

export type ReadingPlan = {
	id: string;
	title: string;
	description: string;
	/** Ex.: "30 dias · 1 capítulo por dia". */
	meta: string;
	days: PlanDay[];
};

function day(title: string, bookId: string, chapter: number): PlanDay {
	return { title, readings: [{ bookId, chapter }] };
}

/**
 * Planos curtos originais (7 dias, um capítulo por dia). Os ids e a ordem
 * dos dias não podem mudar: o progresso salvo no aparelho é por índice.
 */
const WEEK_PLANS: ReadingPlan[] = [
	{
		id: "panorama",
		title: "Panorama da Bíblia",
		description: "Sete capítulos para atravessar a história bíblica.",
		meta: "7 dias · 1 capítulo por dia",
		days: [
			day("A criação", "GEN", 1),
			day("Os Dez Mandamentos", "EXO", 20),
			day("O Senhor é meu pastor", "PSA", 23),
			day("O servo sofredor", "ISA", 53),
			day("O Sermão do Monte", "MAT", 5),
			day("O Verbo se fez carne", "JHN", 1),
			day("Vida no Espírito", "ROM", 8),
		],
	},
	{
		id: "salmos",
		title: "Salmos de confiança",
		description: "Uma semana de oração com os Salmos.",
		meta: "7 dias · 1 capítulo por dia",
		days: [
			day("O bom pastor", "PSA", 23),
			day("O Senhor é minha luz", "PSA", 27),
			day("Provei e vi", "PSA", 34),
			day("Deus é nosso refúgio", "PSA", 46),
			day("Somente em Deus", "PSA", 62),
			day("À sombra do Altíssimo", "PSA", 91),
			day("O guarda de Israel", "PSA", 121),
		],
	},
	{
		id: "jesus",
		title: "Vida de Jesus",
		description: "Sete cenas do Evangelho de Lucas.",
		meta: "7 dias · 1 capítulo por dia",
		days: [
			day("O nascimento", "LUK", 2),
			day("Tentação e missão", "LUK", 4),
			day("O Sermão da planície", "LUK", 6),
			day("A tempestade e a fé", "LUK", 8),
			day("O filho pródigo", "LUK", 15),
			day("Zaqueu", "LUK", 19),
			day("A ressurreição", "LUK", 24),
		],
	},
	{
		id: "sabedoria",
		title: "Sabedoria para o dia",
		description: "Provérbios para decisões e convivência.",
		meta: "7 dias · 1 capítulo por dia",
		days: [
			day("O valor da sabedoria", "PRO", 1),
			day("Confie no Senhor", "PRO", 3),
			day("A sabedoria clama", "PRO", 8),
			day("O justo e o ímpio", "PRO", 10),
			day("A resposta branda", "PRO", 15),
			day("Planos e propósito", "PRO", 16),
			day("Boa reputação", "PRO", 22),
		],
	},
	{
		id: "paulo",
		title: "Cartas de Paulo",
		description: "Fé, amor e vida prática nas cartas.",
		meta: "7 dias · 1 capítulo por dia",
		days: [
			day("Vida no Espírito", "ROM", 8),
			day("Um corpo, muitos membros", "ROM", 12),
			day("O amor", "1CO", 13),
			day("Liberdade e fruto", "GAL", 5),
			day("A armadura de Deus", "EPH", 6),
			day("Alegria e contentamento", "PHP", 4),
			day("A vida nova", "COL", 3),
		],
	},
];

/**
 * Companheiro do devocional de 30 dias: um capítulo por dia seguindo os
 * temas das 4 partes do livro (orienta 1–8, renova 9–15, cresce 16–23,
 * brilha 24–30), sem repetir o capítulo do versículo de cada dia.
 */
const DEVOTIONAL_COMPANION: ReadingPlan = {
	id: "devocional-30",
	title: "30 dias com o devocional",
	description:
		"Um capítulo por dia acompanhando os temas do devocional “A Palavra que ilumina o dia”.",
	meta: "30 dias · 1 capítulo por dia",
	days: [
		// Luz que orienta (dias 1–8)
		day("Luz que orienta · Buscar a sabedoria", "PRO", 2),
		day("Luz que orienta · A luz que veio ao mundo", "JHN", 1),
		day("Luz que orienta · Árvore junto às águas", "JER", 17),
		day("Luz que orienta · Confia e entrega", "PSA", 37),
		day("Luz que orienta · Guiados pela nuvem e pelo fogo", "EXO", 13),
		day("Luz que orienta · Ensina-me o teu caminho", "PSA", 143),
		day("Luz que orienta · Não temas", "ISA", 41),
		day("Luz que orienta · Atravessar o Jordão", "JOS", 3),
		// Luz que renova (dias 9–15)
		day("Luz que renova · Mocidade renovada", "PSA", 103),
		day("Luz que renova · O bom pastor", "JHN", 10),
		day("Luz que renova · Alegria pela manhã", "PSA", 30),
		day("Luz que renova · O descanso de Deus", "HEB", 4),
		day("Luz que renova · Espera em Deus, outra vez", "PSA", 43),
		day("Luz que renova · Mente renovada", "ROM", 12),
		day("Luz que renova · Os que semeiam em lágrimas", "PSA", 126),
		// Luz que cresce (dias 16–23)
		day("Luz que cresce · Enraizados no amor", "EPH", 3),
		day("Luz que cresce · A videira de Deus", "PSA", 80),
		day("Luz que cresce · Andar no Espírito", "ROM", 8),
		day("Luz que cresce · Crescer para a salvação", "1PE", 2),
		day("Luz que cresce · Florescer como o lírio", "HOS", 14),
		day("Luz que cresce · A vida nova", "COL", 3),
		day("Luz que cresce · De força em força", "PSA", 84),
		day("Luz que cresce · Palavra no coração", "DEU", 6),
		// Luz que brilha (dias 24–30)
		day("Luz que brilha · A luz rompe como a alvorada", "ISA", 58),
		day("Luz que brilha · Andar na luz", "1JN", 1),
		day("Luz que brilha · Sereis minhas testemunhas", "ACT", 1),
		day("Luz que brilha · A cidade iluminada", "REV", 21),
		day("Luz que brilha · Filhos da luz", "EPH", 5),
		day("Luz que brilha · O amor que permanece", "1CO", 13),
		day("Luz que brilha · A estrela da manhã", "REV", 22),
	],
};

/**
 * Novo Testamento em 90 dias: os 260 capítulos em ordem, distribuídos de
 * forma equilibrada — 3 capítulos por dia, com um dia de 2 capítulos a
 * cada 9 dias (80 × 3 + 10 × 2 = 260).
 */
function newTestamentPlan(): ReadingPlan {
	const chapters: PlanReading[] = [];
	for (const book of listBooks()) {
		if (book.testament !== "novo") continue;
		for (let chapter = 1; chapter <= book.chapters; chapter++) {
			chapters.push({ bookId: book.id, chapter });
		}
	}

	const days: PlanDay[] = [];
	let cursor = 0;
	for (let index = 0; index < 90; index++) {
		const size = (index + 1) % 9 === 0 ? 2 : 3;
		const readings = chapters.slice(cursor, cursor + size);
		cursor += readings.length;
		days.push({ title: "", readings });
	}

	return {
		id: "novo-testamento-90",
		title: "Novo Testamento em 90 dias",
		description: "De Mateus a Apocalipse, em ordem, sem pressa e sem pausa.",
		meta: "90 dias · cerca de 3 capítulos por dia",
		days,
	};
}

/**
 * Salmos e Provérbios no mês, no esquema clássico: 5 salmos por dia
 * (o do dia, +30, +60, +90, +120) e o provérbio do dia. No dia 30 entram
 * Provérbios 30 e 31, para fechar os dois livros em 30 dias.
 */
function psalmsProverbsPlan(): ReadingPlan {
	const days: PlanDay[] = [];
	for (let dayNumber = 1; dayNumber <= 30; dayNumber++) {
		const readings: PlanReading[] = [0, 30, 60, 90, 120].map((offset) => ({
			bookId: "PSA",
			chapter: dayNumber + offset,
		}));
		readings.push({ bookId: "PRO", chapter: dayNumber });
		if (dayNumber === 30) readings.push({ bookId: "PRO", chapter: 31 });
		days.push({ title: "", readings });
	}

	return {
		id: "salmos-proverbios-30",
		title: "Salmos e Provérbios no mês",
		description: "Cinco salmos e um provérbio por dia: os dois livros inteiros em 30 dias.",
		meta: "30 dias · 5 salmos + 1 provérbio por dia",
		days,
	};
}

/** Todos os planos, dos mais longos para os de 7 dias. */
export function readingPlans(): ReadingPlan[] {
	return [DEVOTIONAL_COMPANION, newTestamentPlan(), psalmsProverbsPlan(), ...WEEK_PLANS];
}
