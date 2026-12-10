export type BibleStory = {
	id: string;
	title: string;
	reference: string;
	bookId: string;
	chapter: number;
	verse: number;
	summary: string;
	minutes: number;
	/** Traço do desenho, em um `viewBox` 0 0 64 64. */
	art: string;
};

/**
 * Histórias mais conhecidas da Bíblia, em ordem cronológica.
 * O aplicativo usa `bookId`, `chapter` e `verse` para abrir a passagem no leitor.
 */
export const BIBLE_STORIES: BibleStory[] = [
	{
		id: "criacao",
		title: "A criação",
		reference: "Gênesis 1:1",
		bookId: "GEN",
		chapter: 1,
		verse: 1,
		summary:
			"No princípio, Deus cria os céus, a terra, a luz e a vida. Em seis dias tudo ganha forma, e o ser humano é feito à imagem de Deus.",
		minutes: 2,
		art: `
			<circle cx="32" cy="24" r="8" />
			<path d="M32 10V6M32 42v-4M14 24h-4M50 24h4M19.3 11.3l-2.8-2.8M44.7 36.7l2.8 2.8M44.7 11.3l2.8-2.8M19.3 36.7l-2.8 2.8" />
			<path d="M8 49c4 0 4 3 8 3s4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3" />
			<path d="M8 57c4 0 4 3 8 3s4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3" />
		`,
	},
	{
		id: "adao-e-eva",
		title: "Adão e Eva",
		reference: "Gênesis 3:1",
		bookId: "GEN",
		chapter: 3,
		verse: 1,
		summary:
			"No jardim do Éden, a serpente questiona a ordem de Deus. Adão e Eva comem do fruto proibido, e a desobediência muda a história da humanidade.",
		minutes: 2,
		art: `
			<path d="M16 54V34" />
			<path d="M16 44l-5-4M16 40l5-4" />
			<circle cx="16" cy="24" r="10" />
			<circle cx="12" cy="21" r="1.5" fill="currentColor" stroke="none" />
			<circle cx="20" cy="27" r="1.5" fill="currentColor" stroke="none" />
			<circle cx="38" cy="30" r="3.4" />
			<path d="M38 33.4V46M38 36l-4 4M38 36l4 4M38 46l-4 8M38 46l4 8" />
			<circle cx="51" cy="32" r="3.2" />
			<path d="M51 35.2V47M51 38l-4 3M51 38l4 3M51 47l-3 7M51 47l3 7" />
			<path d="M8 56h48" />
		`,
	},
	{
		id: "arca-de-noe",
		title: "A arca de Noé",
		reference: "Gênesis 6:14",
		bookId: "GEN",
		chapter: 6,
		verse: 14,
		summary:
			"Deus pede a Noé que construa uma arca para salvar sua família e os animais. Depois do dilúvio, o arco-íris sela a promessa de que a terra não será destruída pelas águas.",
		minutes: 3,
		art: `
			<path d="M12 26a20 16 0 0 1 40 0" />
			<path d="M18 26a14 11 0 0 1 28 0" />
			<path d="M8 44h48l-6 8H14z" />
			<path d="M23 44V34h18v10" />
			<path d="M23 39h18" />
			<path d="M8 56c4 0 4 3 8 3s4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3" />
		`,
	},
	{
		id: "torre-de-babel",
		title: "A torre de Babel",
		reference: "Gênesis 11:4",
		bookId: "GEN",
		chapter: 11,
		verse: 4,
		summary:
			"A humanidade se une para construir uma torre que chegue ao céu. Deus confunde as línguas, e as pessoas se espalham pela terra.",
		minutes: 1,
		art: `
			<path d="M8 56h48" />
			<path d="M18 56V47h28v9" />
			<path d="M22 47V39h20v8" />
			<path d="M26 39V31h12v8" />
			<path d="M29 31v-8h6v8" />
			<path d="M31 23v-5h2v5" />
			<path d="M8 16l3-2 3 2M46 12l3-2 3 2" />
		`,
	},
	{
		id: "mar-vermelho",
		title: "A travessia do mar Vermelho",
		reference: "Êxodo 14:21",
		bookId: "EXO",
		chapter: 14,
		verse: 21,
		summary:
			"Encurralado pelo exército do faraó, Israel vê o mar se abrir. O povo atravessa em terra seca, e as águas se fecham sobre os perseguidores.",
		minutes: 2,
		art: `
			<path d="M6 52h52" />
			<path d="M12 52V26c3-2 5-2 8 0v26" />
			<path d="M52 52V26c-3-2-5-2-8 0v26" />
			<path d="M12 35h8M12 43h8M44 35h8M44 43h8" />
			<circle cx="32" cy="30" r="2.4" />
			<path d="M32 33v9M32 36l-3 4M32 36l3 4" />
		`,
	},
	{
		id: "davi-e-golias",
		title: "Davi e Golias",
		reference: "1 Samuel 17:45",
		bookId: "1SA",
		chapter: 17,
		verse: 45,
		summary:
			"Um jovem pastor enfrenta o gigante filisteu com cinco pedras e uma funda. Davi vence em nome do Senhor, e Israel é libertado do medo.",
		minutes: 3,
		art: `
			<path d="M6 56h52" />
			<circle cx="17" cy="32" r="4" />
			<path d="M17 36v10M17 46l-4 8M17 46l4 8" />
			<path d="M21 38l7-3" />
			<circle cx="30" cy="34" r="2.2" />
			<circle cx="46" cy="20" r="5" />
			<path d="M46 25v17M46 42l-5 9M46 42l5 9" />
			<path d="M40 29l-4 2v8l4 2" />
			<path d="M54 14v38" />
			<path d="M52 14h4l-2-5z" fill="currentColor" stroke="none" />
		`,
	},
	{
		id: "jonas",
		title: "Jonas e o grande peixe",
		reference: "Jonas 1:17",
		bookId: "JON",
		chapter: 1,
		verse: 17,
		summary:
			"Jonas foge do chamado de Deus e embarca para outra direção. Uma grande tempestade e um peixe o levam de volta ao caminho.",
		minutes: 1,
		art: `
			<path d="M6 34c8-13 34-13 42 0-8 13-34 13-42 0z" />
			<path d="M48 34l8-7v14z" />
			<circle cx="16" cy="32" r="1.8" fill="currentColor" stroke="none" />
			<path d="M22 38c3 2 6 2 9 0" />
			<path d="M6 54c4 0 4 3 8 3s4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3" />
		`,
	},
	{
		id: "nascimento-de-jesus",
		title: "O nascimento de Jesus",
		reference: "Lucas 2:7",
		bookId: "LUK",
		chapter: 2,
		verse: 7,
		summary:
			"Em Belém, Jesus nasce e é deitado numa manjedoura. Anjos anunciam a boa notícia aos pastores, e uma estrela guia os magos.",
		minutes: 2,
		art: `
			<path d="M32 12l2.2 6.2L40 20l-5.8 1.8L32 28l-2.2-6.2L24 20l5.8-1.8z" />
			<path d="M18 12l-2-2M46 12l2-2M32 4v3" />
			<path d="M14 50h36l-3 8H17z" />
			<path d="M18 50V40h28v10" />
			<circle cx="32" cy="44" r="4" />
			<path d="M27 58h10" />
		`,
	},
	{
		id: "bom-samaritano",
		title: "O bom samaritano",
		reference: "Lucas 10:30",
		bookId: "LUK",
		chapter: 10,
		verse: 30,
		summary:
			"Um homem é assaltado na estrada e deixado ferido. Um samaritano, considerado estrangeiro, para, cuida dele e paga sua hospedagem.",
		minutes: 2,
		art: `
			<path d="M6 54h52" />
			<circle cx="20" cy="42" r="3.6" />
			<path d="M24 44h12M36 44l6 3M24 44l-4 5" />
			<circle cx="40" cy="28" r="4" />
			<path d="M40 32v8M40 34l-7 7M40 38l6 4" />
			<path d="M50 42h6v8h-6zM56 44h2v3h-2" />
		`,
	},
	{
		id: "filho-prodigo",
		title: "O filho pródigo",
		reference: "Lucas 15:20",
		bookId: "LUK",
		chapter: 15,
		verse: 20,
		summary:
			"Um filho pede sua herança, gasta tudo e acaba cuidando de porcos. Ao voltar para casa, é recebido pelo pai com abraço e festa.",
		minutes: 2,
		art: `
			<path d="M6 52V32l12-8 12 8v20" />
			<path d="M14 52V40h8v12" />
			<path d="M38 52V38a4 4 0 0 1 8 0v14" />
			<circle cx="42" cy="32" r="3.6" />
			<path d="M50 52V40a3.5 3.5 0 0 1 7 0v12" />
			<circle cx="53.5" cy="35" r="3.2" />
			<path d="M42 38c2 2 5 2 7 0" />
		`,
	},
	{
		id: "paes-e-peixes",
		title: "A multiplicação dos pães",
		reference: "João 6:9",
		bookId: "JHN",
		chapter: 6,
		verse: 9,
		summary:
			"Diante de uma multidão faminta, um menino oferece cinco pães e dois peixes. Jesus abençoa o pouco, e todos comem até se fartar.",
		minutes: 2,
		art: `
			<path d="M12 38h40l-4 16H16z" />
			<path d="M12 38c0-3 8-4 20-4s20 1 20 4" />
			<ellipse cx="24" cy="27" rx="7" ry="4.5" />
			<path d="M18 27h12" />
			<path d="M36 31c4-5 11-5 15 0-4 5-11 5-15 0z" />
			<path d="M51 31l5-4v8z" />
		`,
	},
	{
		id: "ressurreicao",
		title: "A ressurreição",
		reference: "João 20:1",
		bookId: "JHN",
		chapter: 20,
		verse: 1,
		summary:
			"No primeiro dia da semana, o túmulo está vazio e a pedra é removida. Jesus ressuscita, e a esperança vence a morte.",
		minutes: 2,
		art: `
			<path d="M8 52V36c0-8 8-14 18-14s18 6 18 14v16" />
			<path d="M20 52V42a6 6 0 0 1 12 0v10" />
			<circle cx="50" cy="47" r="6" />
			<path d="M32 10V6M20 14l-3-3M44 14l3-3" />
			<path d="M6 52h52" />
		`,
	},
];
