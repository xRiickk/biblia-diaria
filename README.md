# LUME · Bíblia Digital

Um app para Android com a **Bíblia completa em português** (Gênesis a Apocalipse) e **um versículo por dia** via notificação push, todos os dias às **8h (horário de Brasília)**.

A identidade visual da marca fica em [`brand/`](brand/): símbolo, ícone, logos vertical e horizontal, submarca, variações de cor, elementos de apoio e aplicações digitais. Abra `brand/preview.html` para ver o manual completo.

## Por que PWA em vez de APK?

Para este caso (uma notificação diária), o app é entregue como **PWA instalável**: você abre a URL no Chrome, toca em **Instalar app** e ele aparece na tela inicial com ícone próprio, funcionando em tela cheia.

Vantagens:

- Um único código, sem Android Studio e sem publicar na Play Store.
- Notificações push funcionam no Android como em um app nativo.
- Atualizações são instantâneas.

Se depois você quiser um APK de verdade para a Play Store, o backend continua o mesmo — só trocamos o cliente.

## Arquitetura

```
Android (Chrome / app instalado)
        │  service worker (sw.js) recebe o push
        ▼
Cloudflare Worker  ── Cron Trigger (11:00 UTC = 08:00 BRT)
        │
        ├── KV: inscrições de push, chaves VAPID e cache da voz do dia
        ├── public/audio/: MP3s já gerados com Matilda para 9 dias (calendário de Brasília)
        ├── ElevenLabs API: voz online opcional (Multilingual v2, com português)
        └── JSON: Bíblia BSL completa (66 livros) embutida no Worker
```

Enviar o push não depende de Firebase: usamos o protocolo **Web Push (VAPID + aes128gcm)** direto do Worker.

## A Bíblia usada

- **Tradução:** Bíblia Portuguesa Mundial (BSL), via [Free Use Bible API](https://bible.helloao.org/docs/pt/).
- **Extensão:** 66 livros canônicos, 1.189 capítulos e 31.098 versículos — de **Gênesis a Apocalipse**. Os 15 livros apócrifos presentes no arquivo original foram removidos.
- **Licença:** domínio público ([detalhes](https://ebible.org/Scriptures/details.php?id=porbrbsl)).
- **Custo:** zero. O texto foi baixado uma vez e está em `data/bible.json`; a Bíblia e o versículo do dia não dependem de APIs de terceiros.
- Cinco versículos que a BSL deixa vazios por questões textuais (como Atos 8:37) são ignorados no rodízio diário e no leitor.

O versículo do dia percorre a Bíblia em ordem, um por dia (ciclo de ~85 anos). Toque em **Ver na Bíblia** para abrir o capítulo correspondente.

## Pré-requisitos

- Node.js 22.18+ (usei o 22.23)
- Conta Cloudflare (gratuita já serve)
- `cf` instalado: `npm install -g cf`
- Python 3 (para os scripts de importação/validação da Bíblia, marca e geração dos MP3)
- Chrome ou Edge (para rasterizar os SVGs da marca em PNG)

## Rodar localmente

```bash
cd biblia-diaria
npm install
copy .dev.vars.example .dev.vars
copy .dev.vars.test.example .dev.vars.test
npm run dev
```

Abra `http://localhost:5173`. Para testar push no celular físico, use a URL publicada (push exige HTTPS).

## Publicar

1. Ajuste `VAPID_SUBJECT` em `cloudflare.config.ts` para o seu e-mail (formato `mailto:voce@exemplo.com`).
2. Faça login: `cf auth login`
3. Deploy: `cf deploy` (o CF cria o namespace KV automaticamente quando solicitado).
4. Defina os secrets:

```bash
npx wrangler secret put ADMIN_TOKEN --name biblia-diaria
npx wrangler secret put ELEVENLABS_API_KEY --name biblia-diaria
```

Crie a chave da ElevenLabs em **Developers → API Keys**. Sem chave ou sem créditos, o app continua normalmente com a voz instalada no celular.

## Instalar no Android

1. Abra a URL do app no **Chrome**.
2. Menu ⋮ → **Instalar app** (ou **Adicionar à tela inicial**).
3. Abra o app instalado e toque em **Ativar notificações**.
4. Pronto: o versículo chega todo dia às 8h.

### Abas

A tela é dividida em cinco abas fixas na parte de baixo: **Hoje**, **Bíblia**, **Estudos**, **Notas** e **Ajustes**. A aba ativa fica salva na URL, então recarregar a página mantém onde você estava.

- **Hoje:** versículo do dia, sequência de dias, devocional de 30 dias, plano ativo, atalho para o capítulo e os versículos da semana.
- **Bíblia:** leitor com os 66 livros, busca por palavra ou referência, capítulos e botão de anotação em cada versículo.
- **Estudos:** devocional de 30 dias, histórias da Bíblia, planos de leitura e comentários sobre o capítulo selecionado no leitor.
- **Notas:** anotações pessoais com busca.
- **Ajustes:** voz do versículo, tamanho do texto, notificações push, instalação do app e identidade da marca.

Ao tocar na notificação ou em **Ver na Bíblia**, o app abre direto na aba **Bíblia** com o versículo destacado.

### Histórias, versículos da semana, sequência e planos

- **Histórias da Bíblia:** doze passagens conhecidas, em ordem cronológica, na aba **Estudos**. Cada cartão abre um resumo curto e leva ao capítulo com o versículo destacado. Os desenhos são traços originais do LUME, não imagens de terceiros. A lista fica em `src/stories.ts` e é servida por `/api/stories`.
- **Versículos da semana:** a aba **Hoje** mostra os 6 dias anteriores. Tocar em um item abre o capítulo com o versículo destacado.
- **Sequência:** o app conta os dias seguidos em que foi aberto. Fica somente no aparelho (`biblia-diaria.streak.v1`) e volta a 1 depois de um dia sem abrir.
- **Planos de leitura:** na aba **Estudos**, servidos por `/api/plans` (gerados em `src/plans.ts` a partir da estrutura da Bíblia e guardados no cache offline): **30 dias com o devocional** (um capítulo por dia seguindo os temas das 4 partes do livro, sem repetir o capítulo do versículo de cada dia), **Novo Testamento em 90 dias** (os 260 capítulos em ordem, cerca de 3 por dia), **Salmos e Provérbios no mês** (5 salmos + 1 provérbio por dia, os dois livros inteiros em 30 dias) e os cinco planos de 7 dias. O progresso fica no `localStorage` (`biblia-diaria.plans.v1`) e entra no backup; abrir o dia marca a leitura como concluída e abre o primeiro capítulo no leitor (os demais seguem pela navegação de capítulos), e o plano ativo aparece também na aba **Hoje**.
- **Devocional de 30 dias:** “A Palavra que ilumina o dia”, em 4 partes (Luz que orienta, renova, cresce e brilha), na aba **Estudos** com atalho na aba **Hoje**. Cada dia tem versículo, reflexão, oração e espaço para anotar; todos os dias ficam abertos, sem trava por pular um dia. O conteúdo fica em `src/devotional.ts` e é servido por `/api/devotional` (o texto do versículo vem da tradução escolhida); progresso e anotações ficam no `localStorage` (`biblia-diaria.devotional.v1`) e entram no backup.
- **Tamanho do texto:** em **Ajustes → Leitura**, quatro tamanhos; a preferência fica em `biblia-diaria.reading.v1`.
- **Busca:** na aba **Bíblia**, por palavra ou referência (por exemplo, `pastor` ou `joao 3:16`), sem diferenciar acentos. A API devolve até 30 resultados e o total encontrado.
- **Uso offline:** depois do primeiro uso com internet, o service worker guarda o app, a Bíblia completa (download único de `/api/bible/offline`, ~1,3 MB comprimido), o devocional, as histórias e o versículo no aparelho; leitura e busca caem para a cópia local sem conexão. Em **Ajustes → Uso offline** dá para ver o estado e baixar/atualizar manualmente. Online, HTML/JS/CSS são sempre buscados da rede primeiro, para o app não ficar preso numa versão velha após deploy.
- **Continuar de onde parou + favoritos:** o leitor guarda o último livro/capítulo (e a tradução) em `biblia-diaria.last-reading.v1`, reabre nele e mostra o cartão **Continue de onde parou** na aba **Hoje**. A estrela ao lado de cada versículo favorita/desfavorita (destaque dourado no leitor); a lista fica na aba **Notas**, em **Versículos favoritos**, e tocar em **Abrir versículo** leva ao capítulo com o versículo destacado. Favoritos (`biblia-diaria.favorites.v1`) e última leitura entram no backup e funcionam offline.
- **Compartilhar como imagem:** o botão **Compartilhar** do versículo do dia (e o da página do devocional) gera no aparelho um card PNG 1080×1350 no estilo do livro e compartilha como arquivo quando o navegador aceita; sem esse suporte, baixa a imagem.

### Ouvir o capítulo inteiro

Na aba **Bíblia**, o botão **Ouvir capítulo** lê o capítulo aberto inteiro com a voz do aparelho, versículo a versículo, com o versículo atual destacado e rolagem acompanhando a leitura. Dá para pausar/continuar (retoma do início do versículo atual), parar e ajustar a velocidade (0,8× a 1,25×); trocar de capítulo ou de aba interrompe a leitura. Versículos longos são quebrados em frases curtas para não serem cortados pelos sintetizadores do Android. Funciona offline com a cópia local da Bíblia. A voz online (ElevenLabs) continua só no versículo do dia, porque um capítulo inteiro consumiria créditos a cada audição.

### Ouvir o versículo

O botão **🔊 Ouvir** lê o versículo do dia. Em **Ajustes → Voz do versículo** você escolhe entre duas origens:

- **Voz do celular (padrão):** usa o Text-to-Speech do Android, em `pt-BR`. É grátis, funciona offline e lista as vozes portuguesas instaladas para você escolher (com velocidade ajustável). Se não houver voz pt-BR, instale uma em _Configurações → Acessibilidade → Síntese de texto_.
- **Voz online:** uma única opção, **Matilda**, com o modelo **ElevenLabs Multilingual v2** (`eleven_multilingual_v2`). Para o dia atual (calendário de Brasília) e os 8 seguintes, o app toca MP3s já gerados e incluídos em `public/audio/`, sem consumir créditos nem depender da API. Nos demais dias, o Worker gera o áudio sob demanda e guarda no KV por 24h. O texto enviado é sempre o versículo determinístico do dia — o app não aceita texto arbitrário. No plano gratuito da ElevenLabs são 10.000 créditos/mês; depois custa **US$ 0,08 por 1.000 caracteres** (≈ US$ 0,016 por versículo). Para uso comercial, é necessário o plano Starter.

Toque de novo em **⏹ Parar** para interromper. Se um MP3 preparado falhar, ou se a chave ou os créditos da API faltarem em um dia não preparado, aparece uma mensagem e você pode voltar para a voz do celular.

A BSL não possui narração gravada: os MP3s são síntese da Matilda, não gravações humanas nem áudio oficial da tradução.

### Áudios preparados

Os arquivos em `public/audio/` cobrem o dia atual (calendário de Brasília) e os 8 seguintes. O cliente lê `public/audio/manifest.json`; se a data de hoje estiver lá, usa o MP3 estático. Depois desse período, cai automaticamente em `/api/tts?voice=matilda`, que gera na primeira reprodução do dia. Não existe hoje um job que adicione novos MP3s automaticamente: o buffer é regenerado com o script abaixo.

Para regenerar (por exemplo, no dia seguinte ou para estender o período):

```bash
$env:ELEVENLABS_API_KEY = "..."   # PowerShell; não comitar a chave
python -X utf8 scripts/gerar_audio.py --days 9
python -X utf8 scripts/gerar_audio.py --days 13
python -X utf8 scripts/gerar_audio.py --start 2026-12-05
python -X utf8 scripts/gerar_audio.py --days 9 --force
```

Arquivos que já existem são aproveitados, então estender o buffer não gasta créditos duas vezes. Use `--force` somente se quiser refazê-los. O script usa o mesmo calendário de Brasília do Worker e o mesmo cálculo de versículo, então os MP3s sempre correspondem ao versículo exibido no app.

### Anotações e estudos

- **Anotações pessoais:** toque em **✍️ Anotar** no versículo do dia ou no ícone ao lado de cada versículo no leitor. As notas ficam no `localStorage` do celular — não vão para o servidor, não precisam de login e funcionam offline.
- A tela **Minhas anotações** tem busca, edição, exclusão e atalho **Abrir versículo**.
- **Estudos públicos:** o card **Estudos sobre este capítulo** mostra materiais em português da [BibleTalk.tv](https://bibletalk.tv/pt), obtidos pela API JSON pública (sem chave, sem custo). O Worker filtra os resultados que realmente citam o livro/capítulo e limita a 5 itens.
- **Licença dos estudos:** [CC BY-NC-SA 4.0](https://bibletalk.tv/pt/license). O crédito aparece no próprio card. Não é domínio público e o uso é não comercial.
- A Free Use Bible API tem comentários, mas **nenhum em português** — por isso usamos essa fonte separada, identificada na interface.

### Testar a notificação agora

Depois de ativar no celular, dispare um envio manual:

```bash
curl -X POST https://SEU-WORKER.workers.dev/api/send-test \
  -H "x-admin-token: SEU_TOKEN"
```

## Personalizar

### Horário

Em `cloudflare.config.ts`, o cron está em UTC:

```ts
triggers.scheduled({ schedule: "0 11 * * *" }); // 11:00 UTC = 08:00 Brasília
```

Lembre de ajustar no horário de verão, se houver.

### Bíblia e versículos

Para atualizar ou trocar a tradução, edite `SOURCE_URL` em `scripts/importar_biblia.py` e rode:

```bash
python -X utf8 scripts/importar_biblia.py
python -X utf8 scripts/validar_biblia.py
```

O script baixa o JSON da Free Use Bible API, remove os apócrifos e gera `data/bible.json` compacto. Depois rode `npm run check && npm test && npm run build`.

O versículo do dia é escolhido por dias desde 1970 no calendário de Brasília. Todos recebem o mesmo versículo, e a troca acontece à meia-noite local — coerente com o envio diário das 8h.

### Endpoints

```
GET  /api/verse                       versículo do dia, posição e histórico de 7 dias
GET  /api/bible/books                 lista dos 66 livros
GET  /api/bible/chapter?book=GEN&chapter=1
GET  /api/bible/search?q=pastor        busca por texto ou referência (até 30 resultados)
GET  /api/stories                      histórias bíblicas com resumo e referência
GET  /api/studies?book=GEN&chapter=1  estudos públicos (BibleTalk.tv)
GET  /api/tts?voice=matilda           áudio online do versículo do dia (cache 24h)
GET  /audio/manifest.json             dias com MP3 preparado
GET  /audio/2026-11-30.mp3            exemplo de MP3 estático
GET  /api/vapid                       chave pública para push
POST /api/subscribe                   salva inscrição
POST /api/unsubscribe                 remove inscrição
POST /api/send-test                   dispara push (x-admin-token)
```

### Identidade visual

A marca **LUME · Bíblia Digital** é gerada em SVG a partir de `scripts/gerar_marca.py`:

```bash
python -X utf8 scripts/gerar_marca.py   # cria/atualiza brand/
python -X utf8 scripts/render_brand.py  # rasteriza os ícones do app (Chrome/Edge)
```

- `brand/simbolo.svg`: livro aberto, chama e cruz em verde, creme e dourado.
- `brand/icone.svg` e `brand/icone-maskable.svg`: folha com cruz e arco dourado sobre verde profundo.
- `brand/logo-horizontal.svg`, `brand/logo-vertical.svg` e `brand/submarca.svg`: assinaturas da marca.
- `brand/logo-horizontal-*.svg`: variações sobre creme, verde, terracota e monocromáticas.
- `brand/elementos/`: arco de luz, folha, cruz, páginas e linhas.
- `brand/aplicacoes/`: leitura, áudio, favoritos, notas, devocional, busca e ajustes.
- `brand/preview.html`: manual visual com todas as peças.

O app usa os PNGs em `public/icons/`, os ícones de aplicação em `public/icons/apps/` e o logo em `public/brand/`. `scripts/render_brand.py` copia os SVGs necessários, então rode-o depois de alterar a marca.

## Comandos úteis

```bash
npm run check   # format + lint + tipos
npm test        # testes do Worker
npm run build   # build sem deploy
npm run deploy  # publicar
```
