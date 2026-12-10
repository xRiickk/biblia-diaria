export type DevotionalPart = {
	id: string;
	title: string;
	/** Primeiro e último dia da parte, inclusive. */
	from: number;
	to: number;
	anchorReference: string;
	description: string;
};

export type DevotionalDay = {
	day: number;
	partId: string;
	title: string;
	bookId: string;
	chapter: number;
	verse: number;
	reflection: string;
	prayer: string;
};

/**
 * Devocional de 30 dias do LUME — "A Palavra que ilumina o dia".
 *
 * Estrutura, tom e os dias 1–3 vêm da amostra do livro devocional da Bianca
 * (30 dias em 4 partes, uma página por dia: versículo, reflexão, oração e
 * espaço para anotar). Os dias 4–30 foram escritos para o app no mesmo tom.
 * O texto do versículo não fica aqui: ele é resolvido na BSL (ou na tradução
 * escolhida) pela API, para nunca divergir do leitor.
 */
export const DEVOTIONAL = {
	title: "A Palavra que ilumina o dia",
	subtitle: "Devocional de 30 dias",
	intro:
		"Cinco minutos por dia, um passo de cada vez. Cada dia tem um versículo, uma reflexão curta, uma oração e um espaço para anotar o que Deus falou com você.",
	encouragement:
		"Se perder um dia, não desista. Volte no dia seguinte, sem culpa. A luz não apaga porque você parou — ela continua lá, esperando você.",
};

export const DEVOTIONAL_PARTS: DevotionalPart[] = [
	{
		id: "orienta",
		title: "Luz que orienta",
		from: 1,
		to: 8,
		anchorReference: "Salmos 119:105",
		description:
			"Quando não sabemos para onde ir. A Palavra como lâmpada para os pés: luz suficiente para o próximo passo.",
	},
	{
		id: "renova",
		title: "Luz que renova",
		from: 9,
		to: 15,
		anchorReference: "Isaías 40:31",
		description:
			"Quando estamos cansados. Esperar no Senhor e renovar as forças, um dia de cada vez.",
	},
	{
		id: "cresce",
		title: "Luz que cresce",
		from: 16,
		to: 23,
		anchorReference: "Salmos 1:3",
		description:
			"Quando a fé precisa de raízes. Como a árvore plantada junto às águas, que dá fruto na estação própria.",
	},
	{
		id: "brilha",
		title: "Luz que brilha",
		from: 24,
		to: 30,
		anchorReference: "Mateus 5:14",
		description:
			"Quando a luz recebida vira luz compartilhada. Vocês são a luz do mundo — e o mundo precisa vê-la.",
	},
];

export const DEVOTIONAL_DAYS: DevotionalDay[] = [
	{
		day: 1,
		partId: "orienta",
		title: "O próximo passo",
		bookId: "PSA",
		chapter: 119,
		verse: 105,
		reflection:
			"A Palavra de Deus não promete iluminar a estrada inteira de uma só vez. Ela é lâmpada para os pés: luz suficiente para o próximo passo. E, muitas vezes, é só isso que a gente precisa. Quando não sabemos o que vem depois, a tentação é ficar parado — ou correr sem direção. O Salmo nos convida a outro caminho: dar o passo que a luz de hoje já mostra, e confiar que amanhã haverá luz de novo. Hoje, antes de decidir qualquer coisa, leia o versículo mais uma vez, devagar. Qual é o próximo passo que ele ilumina para você?",
		prayer:
			"Senhor, ilumina o meu próximo passo. Eu não preciso ver o caminho inteiro — só preciso confiar na Tua luz hoje. Amém.",
	},
	{
		day: 2,
		partId: "orienta",
		title: "A luz da vida",
		bookId: "JHN",
		chapter: 8,
		verse: 12,
		reflection:
			"Jesus não diz apenas que traz luz. Ele diz que é a luz. Seguir Jesus, então, não é só concordar com uma ideia — é andar perto dEle, no ritmo dEle, olhando para onde Ele olha. Quem anda na luz não tropeça no escuro, não porque o caminho ficou fácil, mas porque não está mais sozinho nele. A luz da vida não apaga os problemas; ela mostra por onde passar por eles. Pense no seu dia de hoje: em que lugar você tem andado no escuro, tentando resolver tudo sozinho? Leve esse lugar para perto de Jesus.",
		prayer:
			"Jesus, luz do mundo, anda comigo hoje. Onde houver escuridão no meu coração, entra com a Tua luz. Amém.",
	},
	{
		day: 3,
		partId: "orienta",
		title: "Plantado junto às águas",
		bookId: "PSA",
		chapter: 1,
		verse: 3,
		reflection:
			"A árvore do Salmo não corre atrás do fruto. Ela está plantada no lugar certo, com as raízes na água, e o fruto vem na estação própria — nem antes, nem depois. Crescer na fé é parecido com isso. Tem dia que a gente não vê nada mudando, mas as raízes estão crescendo por baixo. A Palavra lida todos os dias é a água que alimenta essas raízes. Se hoje você se sente pequeno, ou acha que está demorando para dar fruto, lembre-se: a árvore não se compara com as outras. Ela só precisa continuar plantada.",
		prayer:
			"Senhor, planta-me junto às Tuas águas. Dá-me paciência para crescer e fé para esperar o fruto na estação certa. Amém.",
	},
	{
		day: 4,
		partId: "orienta",
		title: "Confiar de todo o coração",
		bookId: "PRO",
		chapter: 3,
		verse: 5,
		reflection:
			"Confiar de todo o coração é diferente de entender tudo. O nosso entendimento enxerga só um pedaço da história — o pedaço de hoje, com o cansaço de hoje. Deus enxerga a história inteira. Isso não significa desligar a cabeça, mas não fazer dela o único apoio. Quando uma decisão pesar, experimente trocar a pergunta: em vez de “o que eu consigo controlar?”, pergunte “em quem eu estou confiando?”. A luz que orienta nem sempre mostra o destino; às vezes ela só mostra em quem segurar a mão.",
		prayer:
			"Senhor, eu confio em Ti de todo o coração. Quando o meu entendimento não alcançar, sustenta-me com a Tua sabedoria. Amém.",
	},
	{
		day: 5,
		partId: "orienta",
		title: "Este é o caminho",
		bookId: "ISA",
		chapter: 30,
		verse: 21,
		reflection:
			"Deus não grita de longe; Ele fala de perto, atrás de nós, como quem caminha junto. A promessa não é que nunca vamos nos desviar, mas que haverá uma voz para nos chamar de volta: “Este é o caminho. Ande nele.” Para ouvir essa voz, é preciso um pouco de silêncio — ela costuma falar baixo, no meio da pressa. Hoje, antes de responder, decidir ou correr, pare por um minuto. Respire. Pergunte: “Senhor, qual é o caminho aqui?” E escute com calma.",
		prayer:
			"Senhor, afina os meus ouvidos para a Tua voz. Quando eu me desviar, chama-me de volta para o caminho. Amém.",
	},
	{
		day: 6,
		partId: "orienta",
		title: "Mostra-me os teus caminhos",
		bookId: "PSA",
		chapter: 25,
		verse: 4,
		reflection:
			"Davi não pede um mapa completo; pede para ser ensinado. Há uma diferença grande entre saber o caminho e aprender a andar nele. Deus gosta de ensinar no passo a passo, como um pai que segura a bicicleta e vai soltando aos poucos. Se hoje você se sente perdido em alguma área — família, trabalho, futuro — transforme a ansiedade em pedido: “Mostra-me, ensina-me.” Quem pede direção com humildade raramente fica sem resposta por muito tempo.",
		prayer:
			"Mostra-me os Teus caminhos, Senhor, e ensina-me as Tuas veredas. Eu quero aprender a andar contigo. Amém.",
	},
	{
		day: 7,
		partId: "orienta",
		title: "Forte e corajoso",
		bookId: "JOS",
		chapter: 1,
		verse: 9,
		reflection:
			"Josué ouviu “seja forte e corajoso” porque tinha motivos reais para ter medo: um povo para liderar e um rio para atravessar. A coragem que Deus pede não é ausência de medo; é seguir mesmo com o coração acelerado, porque Ele vai junto. Repare na promessa: “está com você por onde quer que você andar”. Não é “se der certo”, é “por onde andar”. Qual é o seu rio de hoje? Atravesse lembrando quem vai ao seu lado.",
		prayer:
			"Senhor, dá-me força e coragem para hoje. Tira o pavor do meu coração e lembra-me que Tu estás comigo. Amém.",
	},
	{
		day: 8,
		partId: "orienta",
		title: "Ele vai adiante",
		bookId: "DEU",
		chapter: 31,
		verse: 8,
		reflection:
			"Antes de você chegar, Deus já esteve lá. Na conversa difícil, no exame, na decisão, no lugar novo — Ele vai adiante, preparando o caminho e esperando por você do outro lado. Isso muda a forma de entrar em qualquer lugar: não entramos sozinhos nem de surpresa para Deus. E a promessa é dupla: Ele vai adiante e Ele estará com você. Fechamos esta primeira parte assim: orientado pela luz, acompanhado pela presença. Não tenha medo. Não desanime.",
		prayer:
			"Senhor, obrigado porque Tu vais adiante de mim. Eu entro neste dia sem medo, porque Tu não me deixas. Amém.",
	},
	{
		day: 9,
		partId: "renova",
		title: "Forças renovadas",
		bookId: "ISA",
		chapter: 40,
		verse: 31,
		reflection:
			"Esperar no Senhor não é ficar parado olhando o relógio; é trocar de força. A nossa força acaba — a dEle, não. Isaías fala com gente cansada de verdade, que já tinha tentado de tudo. A renovação prometida não é um empurrão para correr mais rápido, mas asas para subir acima do peso. Tem dias em que o maior ato de fé é descansar e esperar. Se hoje você está no limite, não se cobre voar: apenas espere nEle, e deixe a força ser trocada.",
		prayer:
			"Senhor, eu espero em Ti. Renova as minhas forças e levanta-me acima do cansaço de hoje. Amém.",
	},
	{
		day: 10,
		partId: "renova",
		title: "Ele restaura a alma",
		bookId: "PSA",
		chapter: 23,
		verse: 3,
		reflection:
			"O Pastor não apenas guia; Ele restaura. Restaurar é consertar o que quebrou, devolver ao estado original — como quem restaura uma obra de arte com paciência, sem pressa e sem desprezo pelas rachaduras. Talvez a sua alma esteja cansada de um jeito que dormir não resolve. O Salmo diz que há um lugar de restauração, e ele fica perto do Pastor. Hoje, em vez de se cobrar estar bem, deixe-se cuidar. Quem restaura é Ele.",
		prayer:
			"Bom Pastor, restaura a minha alma. Cura o que quebrou em mim e guia-me pelos Teus caminhos. Amém.",
	},
	{
		day: 11,
		partId: "renova",
		title: "A cada manhã",
		bookId: "LAM",
		chapter: 3,
		verse: 23,
		reflection:
			"Jeremias escreveu isso no meio da ruína, não depois dela. “Grande é a tua fidelidade” nasceu de um coração que tinha perdido quase tudo, menos a certeza de que a misericórdia de Deus se renova a cada manhã. Repare: não é a misericórdia de ontem reciclada; é nova, feita para o dia de hoje. O que você fez ou deixou de fazer ontem não esgota o estoque de Deus. Hoje de manhã, antes de qualquer outra notícia, receba esta: há misericórdia nova para você.",
		prayer:
			"Senhor, obrigado pela misericórdia que se renova a cada manhã. Grande é a Tua fidelidade sobre a minha vida. Amém.",
	},
	{
		day: 12,
		partId: "renova",
		title: "Descanso para os cansados",
		bookId: "MAT",
		chapter: 11,
		verse: 28,
		reflection:
			"Jesus não diz “esforcem-se mais”; diz “venham a mim”. O convite é para os cansados e sobrecarregados — exatamente como estão, sem precisar arrumar a vida antes. Descanso, aqui, não é só parar: é trocar de jugo, deixar de carregar sozinho o que nunca foi feito para um ombro só. O que você tem carregado que poderia entregar hoje? Nomeie esse peso em oração, um por um, e ouça o convite de novo: venha, e eu lhe darei descanso.",
		prayer:
			"Jesus, eu venho a Ti cansado e sobrecarregado. Recebe os meus pesos e dá-me o Teu descanso. Amém.",
	},
	{
		day: 13,
		partId: "renova",
		title: "Espera em Deus",
		bookId: "PSA",
		chapter: 42,
		verse: 11,
		reflection:
			"O salmista conversa com a própria alma, como quem segura um amigo pelo ombro: “Por que você está assim? Espera em Deus.” Nem sempre a alma obedece na hora — e tudo bem. A fé, aqui, não é sentir-se bem; é declarar “eu ainda o louvarei” mesmo sem sentir nada. Se hoje o coração está perturbado, faça como ele: fale com a sua alma em voz alta, com carinho e firmeza. A esperança também se pratica.",
		prayer: "Senhor, aquieta a minha alma perturbada. Eu espero em Ti e ainda Te louvarei. Amém.",
	},
	{
		day: 14,
		partId: "renova",
		title: "Renovado dia após dia",
		bookId: "2CO",
		chapter: 4,
		verse: 16,
		reflection:
			"Paulo reconhece o desgaste por fora — o corpo cansa, o tempo passa, as lutas deixam marcas. Mas ele enxerga outro movimento, invisível: por dentro, renovação dia após dia. Deus trabalha no interior em ritmo diário, como quem rega uma planta sem fazer barulho. Talvez você não veja mudança grande, mas há uma obra silenciosa acontecendo. Não desanime com o que se desgasta; preste atenção no que está sendo renovado.",
		prayer:
			"Senhor, renova-me por dentro, dia após dia. Não me deixes desanimar com o desgaste de fora. Amém.",
	},
	{
		day: 15,
		partId: "renova",
		title: "A alegria que fortalece",
		bookId: "NEH",
		chapter: 8,
		verse: 10,
		reflection:
			"O povo chorava ao ouvir a Palavra, e Neemias interrompe o choro com uma ordem inesperada: comam, bebam, repartam, celebrem. “A alegria do Senhor é a força de vocês.” Alegria, aqui, não é euforia nem negação da dor; é força que vem de saber quem Deus é. E repare: ela se reparte — enviar porções a quem não tem nada preparado. Hoje, celebre algo pequeno e compartilhe com alguém. A alegria dividida vira força multiplicada.",
		prayer:
			"Senhor, enche-me da Tua alegria, que é a minha força. Ensina-me a repartir o que recebo. Amém.",
	},
	{
		day: 16,
		partId: "cresce",
		title: "Raízes firmes",
		bookId: "COL",
		chapter: 2,
		verse: 7,
		reflection:
			"Paulo mistura duas imagens: planta enraizada e prédio edificado. Raiz para baixo, construção para cima — crescimento de verdade acontece nos dois sentidos. E o sinal de que está funcionando não é barulho, é gratidão transbordando. Antes de pedir mais altura, cuide da profundidade: tempo com a Palavra, oração sincera, comunidade. Árvore com raiz funda não teme vento. Hoje, regue a sua raiz e agradeça por uma coisa concreta.",
		prayer:
			"Senhor, enraíza-me em Ti e firma a minha fé. Que a minha vida transborde de gratidão. Amém.",
	},
	{
		day: 17,
		partId: "cresce",
		title: "Permanecer na videira",
		bookId: "JHN",
		chapter: 15,
		verse: 5,
		reflection:
			"O ramo não produz fruto se esforçando; produz permanecendo ligado. Jesus troca a lógica da performance pela lógica da conexão: “sem mim vocês não podem fazer nada” não é ameaça, é alívio. O fruto é consequência da seiva, não do esforço do ramo. Crescer, então, é ficar perto: ouvir a Palavra, orar, obedecer no pouco. Hoje, em vez de se cobrar fruto, cuide da ligação. O resto vem.",
		prayer:
			"Jesus, videira verdadeira, mantém-me ligado a Ti. Que a Tua vida produza fruto em mim. Amém.",
	},
	{
		day: 18,
		partId: "cresce",
		title: "Fruto do Espírito",
		bookId: "GAL",
		chapter: 5,
		verse: 22,
		reflection:
			"Paulo chama de “fruto”, no singular: amor, alegria, paz, paciência… não são peças separadas para colecionar, mas um conjunto que amadurece junto, como um cacho. E fruto não se fabrica; cultiva-se. Ninguém aperta um botão e vira paciente — mas quem anda com o Espírito, dia após dia, percebe a paciência nascendo onde antes só havia irritação. Escolha um aspecto do fruto para pedir hoje e observe, sem pressa, Deus trabalhando.",
		prayer:
			"Espírito Santo, faz crescer em mim o Teu fruto: amor, alegria, paz e paciência para este dia. Amém.",
	},
	{
		day: 19,
		partId: "cresce",
		title: "Crescer na graça",
		bookId: "2PE",
		chapter: 3,
		verse: 18,
		reflection:
			"Pedro termina a carta com um convite, não com uma cobrança: “cresçam na graça e no conhecimento”. Graça e conhecimento andam juntos — conhecer mais de Jesus e, ao mesmo tempo, depender mais da graça dEle. Quem cresce só em conhecimento pode ficar orgulhoso; quem cresce só em sentimento pode ficar raso. Deus quer os dois: mente iluminada e coração humilde. Hoje, aprenda uma coisa nova sobre Jesus e receba, de novo, a graça dEle.",
		prayer:
			"Senhor Jesus, faz-me crescer na Tua graça e no conhecimento de Ti, hoje e sempre. Amém.",
	},
	{
		day: 20,
		partId: "cresce",
		title: "Florescer como a palmeira",
		bookId: "PSA",
		chapter: 92,
		verse: 12,
		reflection:
			"A palmeira floresce no deserto porque suas raízes buscam água profunda, onde a superfície não alcança. O cedro cresce devagar, mas dura séculos. O Salmo junta os dois para dizer: o justo floresce e cresce — beleza e firmeza, no tempo certo. Se o seu ambiente hoje parece deserto, não conclua que você não pode florescer. A fonte não está no ambiente; está na profundidade. Busque água funda na Palavra de hoje.",
		prayer:
			"Senhor, faz-me florescer como a palmeira e crescer como o cedro, mesmo em tempo de deserto. Amém.",
	},
	{
		day: 21,
		partId: "cresce",
		title: "Verdade em amor",
		bookId: "EPH",
		chapter: 4,
		verse: 15,
		reflection:
			"Crescer “em todas as coisas” passa pela boca: falar a verdade em amor. Verdade sem amor vira pedra; amor sem verdade vira faz de conta. Deus nos chama para os dois juntos — honestidade com ternura, firmeza com cuidado. Isso vale para corrigir, pedir perdão, dizer não e dizer eu te amo. Hoje, antes de uma conversa importante, peça a Deus as palavras certas e o coração certo para dizê-las.",
		prayer:
			"Senhor, ensina-me a falar a verdade em amor. Guarda a minha boca e faz-me crescer em Cristo. Amém.",
	},
	{
		day: 22,
		partId: "cresce",
		title: "Luz da alvorada",
		bookId: "PRO",
		chapter: 4,
		verse: 18,
		reflection:
			"A alvorada não acende de uma vez: primeiro um fio de luz, depois o céu clareia, até ser dia perfeito. Provérbios diz que a vida de quem anda com Deus é assim — brilha cada vez mais. Talvez você ainda esteja no fio de luz, e tudo bem: alvorada é promessa de dia, não sinal de fracasso. Não compare o seu amanhecer com o meio-dia de outra pessoa. Continue andando; a luz aumenta no caminho.",
		prayer:
			"Senhor, faz a Tua luz brilhar cada vez mais na minha vida, até ser dia perfeito. Amém.",
	},
	{
		day: 23,
		partId: "cresce",
		title: "Palavra guardada",
		bookId: "PSA",
		chapter: 119,
		verse: 11,
		reflection:
			"Guardar a Palavra no coração é como guardar uma lamparina acesa dentro de casa: quando a tentação bate, já há luz lá dentro. Não se trata de decorar por obrigação, mas de esconder um tesouro onde ninguém rouba. Um versículo guardado volta à mente na hora certa — no trânsito, na discussão, na madrugada. Hoje, escolha um versículo desta jornada e repita-o algumas vezes, devagar, até ele morar em você.",
		prayer:
			"Senhor, escondi a Tua palavra no meu coração. Guarda-me do mal e firma os meus passos. Amém.",
	},
	{
		day: 24,
		partId: "brilha",
		title: "Luz do mundo",
		bookId: "MAT",
		chapter: 5,
		verse: 14,
		reflection:
			"Depois de receber luz por 23 dias, ouvimos o envio: “Vocês são a luz do mundo.” Não é um elogio para guardar; é uma identidade para viver. Cidade sobre o monte não se esconde — e também não precisa gritar: ela simplesmente está lá, acesa, e quem está perdido encontra o caminho. A sua casa, o seu trabalho, a sua rua são o monte onde Deus colocou você. Hoje, apenas esteja aceso onde você já está.",
		prayer:
			"Senhor, obrigado por me fazeres luz do mundo. Coloca-me onde a Tua luz é necessária hoje. Amém.",
	},
	{
		day: 25,
		partId: "brilha",
		title: "Deixe brilhar",
		bookId: "MAT",
		chapter: 5,
		verse: 16,
		reflection:
			"Jesus não manda fabricar luz; manda deixar brilhar a que já existe. O obstáculo, muitas vezes, não é falta de luz — é medo, vergonha ou comodidade cobrindo a lamparina. E o objetivo não é aparecer: é que as pessoas vejam as boas obras e glorifiquem o Pai. Uma ajuda concreta, uma palavra gentil, uma oração por alguém: coisas pequenas que apontam para um Deus grande. Hoje, tire a tampa de uma boa obra.",
		prayer: "Pai, deixa a Tua luz brilhar através de mim, para que outros Te glorifiquem. Amém.",
	},
	{
		day: 26,
		partId: "brilha",
		title: "Luzes no mundo",
		bookId: "PHP",
		chapter: 2,
		verse: 15,
		reflection:
			"Paulo imagina os cristãos como estrelas numa noite escura: não competem com o sol, apenas brilham onde estão, e isso basta para orientar quem olha para cima. Brilhar, aqui, tem a ver com caráter: ser íntegro e puro no meio de uma geração torta. Não é sobre ser perfeito, é sobre ser diferente — honesto quando seria fácil trapacear, gentil quando o ambiente é áspero. A sua constância silenciosa pode ser o céu de alguém.",
		prayer:
			"Senhor, faz-me brilhar como luz no mundo, com integridade e pureza em tudo o que eu fizer. Amém.",
	},
	{
		day: 27,
		partId: "brilha",
		title: "Levante-se e resplandeça",
		bookId: "ISA",
		chapter: 60,
		verse: 1,
		reflection:
			"“Levante-se” é ordem para quem estava caído; “resplandeça” é destino para quem achava que não tinha mais brilho. E o motivo não é a nossa força: “a sua luz chegou, e a glória do Senhor raiou sobre você”. A gente brilha porque foi iluminado, como a lua reflete o sol. Se hoje você se sente apagado, ouça o chamado de novo: levante-se. A luz já chegou; o resplendor é consequência.",
		prayer:
			"Senhor, eu me levanto na Tua luz. Faz a Tua glória raiar sobre mim e através de mim. Amém.",
	},
	{
		day: 28,
		partId: "brilha",
		title: "Chamados para a luz",
		bookId: "1PE",
		chapter: 2,
		verse: 9,
		reflection:
			"Pedro lembra quem somos antes de dizer o que fazer: raça eleita, sacerdócio real, povo de Deus. A missão nasce da identidade — proclamar as excelências de quem nos chamou das trevas para a sua maravilhosa luz. Quem foi tirado do escuro tem história para contar. Você não precisa de palco; precisa de memória: lembrar de onde Deus tirou você e contar isso com gratidão, na hora certa, para a pessoa certa.",
		prayer:
			"Senhor, obrigado por me chamares das trevas para a Tua maravilhosa luz. Usa a minha história para Te proclamar. Amém.",
	},
	{
		day: 29,
		partId: "brilha",
		title: "Amor que testemunha",
		bookId: "JHN",
		chapter: 13,
		verse: 35,
		reflection:
			"Jesus disse que o mundo reconheceria os discípulos não pelo discurso, mas pelo amor uns pelos outros. O brilho mais convincente não é o da vitrine; é o da mesa compartilhada, do perdão dado, da presença na hora difícil. Amar gente de verdade — inclusive a difícil — é a luz que não se apaga com argumento nenhum. Hoje, escolha uma pessoa e ame de forma prática: uma mensagem, uma visita, uma ajuda sem anúncio.",
		prayer:
			"Jesus, ensina-me a amar como Tu amaste. Que o meu amor mostre ao mundo que sou Teu discípulo. Amém.",
	},
	{
		day: 30,
		partId: "brilha",
		title: "Brilhar como estrelas",
		bookId: "DAN",
		chapter: 12,
		verse: 3,
		reflection:
			"Chegamos ao fim da jornada — e ao começo de outra. Daniel promete que quem conduz muitos à justiça brilhará como as estrelas para todo o sempre. Repare no caminho que fizemos: a luz orientou, renovou, fez crescer e agora brilha através de você. Não guarde o que recebeu. Volte às suas anotações, veja o quanto você caminhou e, se puder, convide alguém para começar o Dia 1. A luz que se compartilha nunca diminui.",
		prayer:
			"Senhor, obrigado por estes 30 dias de luz. Faz-me brilhar como estrela, conduzindo outros a Ti. Amém.",
	},
];
