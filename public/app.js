const NOTES_KEY = "biblia-diaria.notes.v1";
const VOICE_KEY = "biblia-diaria.voice.v1";
const TRANSLATION_KEY = "biblia-diaria.translation";
const FAVORITE_KEY = "biblia-diaria.favorites.v1";
const MARKER_KEY = "biblia-diaria.markers.v1";
const ONLINE_VOICES = new Set(["matilda"]);
const ONLINE_VOICE_NAMES = { matilda: "Matilda" };
const LEGACY_ONLINE_VOICES = {
	rachel: "matilda",
	bella: "matilda",
	elli: "matilda",
	sarah: "matilda",
	adam: "matilda",
	antoni: "matilda",
	roger: "matilda",
};
const AUDIO_MANIFEST_URL = "/audio/manifest.json";
const STREAK_KEY = "biblia-diaria.streak.v1";
const STATS_KEY = "biblia-diaria.stats.v1";
const PLANS_KEY = "biblia-diaria.plans.v1";
const READING_KEY = "biblia-diaria.reading.v1";
const GOAL_KEY = "biblia-diaria.goal.v1";
const DEVOTIONAL_KEY = "biblia-diaria.devotional.v1";
const LAST_READING_KEY = "biblia-diaria.last-reading.v1";
const SAO_PAULO_TIME_ZONE = "America/Sao_Paulo";

/**
 * Planos de leitura vêm de /api/plans (gerados no servidor a partir da
 * estrutura da Bíblia) e ficam no cache offline do service worker.
 * Cada dia tem uma ou mais leituras (livro + capítulo).
 */
let readingPlans = [];

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
	timeZone: SAO_PAULO_TIME_ZONE,
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});

const elements = {
	date: document.querySelector("#date"),
	streak: document.querySelector("#streak"),
	verseText: document.querySelector("#verse-text"),
	verseReference: document.querySelector("#verse-reference"),
	versePosition: document.querySelector("#verse-position"),
	listen: document.querySelector("#listen"),
	annotateVerse: document.querySelector("#annotate-verse"),
	share: document.querySelector("#share"),
	openVerse: document.querySelector("#open-verse"),
	todayReference: document.querySelector("#today-reference"),
	openDailyChapter: document.querySelector("#open-daily-chapter"),
	week: document.querySelector("#week"),
	weekList: document.querySelector("#week-list"),
	todayPlan: document.querySelector("#today-plan"),
	todayPlanTitle: document.querySelector("#today-plan-title"),
	todayPlanNext: document.querySelector("#today-plan-next"),
	todayPlanMeta: document.querySelector("#today-plan-meta"),
	todayPlanBar: document.querySelector("#today-plan-bar"),
	todayPlanOpen: document.querySelector("#today-plan-open"),
	todayDevotional: document.querySelector("#today-devotional"),
	todayDevotionalTitle: document.querySelector("#today-devotional-title"),
	todayDevotionalNext: document.querySelector("#today-devotional-next"),
	todayDevotionalMeta: document.querySelector("#today-devotional-meta"),
	todayDevotionalBar: document.querySelector("#today-devotional-bar"),
	todayDevotionalOpen: document.querySelector("#today-devotional-open"),
	continueReading: document.querySelector("#continue-reading"),
	continueReadingTitle: document.querySelector("#continue-reading-title"),
	continueReadingMeta: document.querySelector("#continue-reading-meta"),
	continueReadingOpen: document.querySelector("#continue-reading-open"),
	devotionalIntro: document.querySelector("#devotional-intro"),
	devotionalBar: document.querySelector("#devotional-bar"),
	devotionalMeta: document.querySelector("#devotional-meta"),
	devotionalMap: document.querySelector("#devotional-map"),
	devotionalDay: document.querySelector("#devotional-day"),
	devotionalEncouragement: document.querySelector("#devotional-encouragement"),
	reader: document.querySelector("#reader"),
	translation: document.querySelector("#translation"),
	translationSelect: document.querySelector("#translation-select"),
	translationStatus: document.querySelector("#translation-status"),
	book: document.querySelector("#book"),
	chapter: document.querySelector("#chapter"),
	chapterText: document.querySelector("#chapter-text"),
	bibleSearch: document.querySelector("#bible-search"),
	bibleQuery: document.querySelector("#bible-query"),
	searchResults: document.querySelector("#search-results"),
	prevChapter: document.querySelector("#prev-chapter"),
	chapterListen: document.querySelector("#chapter-listen"),
	chapterListenLabel: document.querySelector("#chapter-listen-label"),
	chapterPause: document.querySelector("#chapter-pause"),
	chapterStop: document.querySelector("#chapter-stop"),
	chapterRate: document.querySelector("#chapter-rate"),
	chapterAudioStatus: document.querySelector("#chapter-audio-status"),
	nextChapter: document.querySelector("#next-chapter"),
	studiesContext: document.querySelector("#studies-context"),
	studiesList: document.querySelector("#studies-list"),
	studiesCredit: document.querySelector("#studies-credit"),
	studiesOpenBible: document.querySelector("#studies-open-bible"),
	plansList: document.querySelector("#plans-list"),
	plansCount: document.querySelector("#plans-count"),
	storiesList: document.querySelector("#stories-list"),
	storyDialog: document.querySelector("#story-dialog"),
	storyDialogArt: document.querySelector("#story-dialog-art"),
	storyDialogTitle: document.querySelector("#story-dialog-title"),
	storyDialogRef: document.querySelector("#story-dialog-ref"),
	storyDialogText: document.querySelector("#story-dialog-text"),
	storyDialogOpen: document.querySelector("#story-dialog-open"),
	storyClose: document.querySelector("#story-close"),
	notesCount: document.querySelector("#notes-count"),
	noteEditor: document.querySelector("#note-editor"),
	noteReference: document.querySelector("#note-reference"),
	noteText: document.querySelector("#note-text"),
	saveNote: document.querySelector("#save-note"),
	cancelNote: document.querySelector("#cancel-note"),
	deleteNote: document.querySelector("#delete-note"),
	noteSearch: document.querySelector("#note-search"),
	notesList: document.querySelector("#notes-list"),
	favoritesCount: document.querySelector("#favorites-count"),
	favoritesList: document.querySelector("#favorites-list"),
	status: document.querySelector("#status"),
	message: document.querySelector("#message"),
	enable: document.querySelector("#enable"),
	disable: document.querySelector("#disable"),
	install: document.querySelector("#install"),
	toast: document.querySelector("#toast"),
	voiceSource: document.querySelector("#voice-source"),
	localVoiceField: document.querySelector("#local-voice-field"),
	localVoice: document.querySelector("#local-voice"),
	onlineVoiceField: document.querySelector("#online-voice-field"),
	onlineVoice: document.querySelector("#online-voice"),
	speechRate: document.querySelector("#speech-rate"),
	rateValue: document.querySelector("#rate-value"),
	voiceStatus: document.querySelector("#voice-status"),
	fontSize: document.querySelector("#font-size"),
	themeToggle: document.querySelector("#theme-toggle"),
	themeIconSun: document.querySelector("#theme-icon-sun"),
	themeIconMoon: document.querySelector("#theme-icon-moon"),
	focusModeBtn: document.querySelector("#focus-mode"),
	exportData: document.querySelector("#export-data"),
	importData: document.querySelector("#import-data"),
	importFile: document.querySelector("#import-file"),
	backupMessage: document.querySelector("#backup-message"),
	goalEnable: document.querySelector("#goal-enable"),
	goalChapters: document.querySelector("#goal-chapters"),
	goalStreak: document.querySelector("#goal-streak"),
	goalMessage: document.querySelector("#goal-message"),
	statChapters: document.querySelector("#stat-chapters"),
	statVerses: document.querySelector("#stat-verses"),
	statTime: document.querySelector("#stat-time"),
	statBooks: document.querySelector("#stat-books"),
	statFavBook: document.querySelector("#stat-fav-book"),
	statFavChapter: document.querySelector("#stat-fav-chapter"),
	statsMessage: document.querySelector("#stats-message"),
	offlineStatus: document.querySelector("#offline-status"),
	offlineDownload: document.querySelector("#offline-download"),
	offlineMessage: document.querySelector("#offline-message"),
};

let registration = null;
let installPrompt = null;
let currentVerse = null;
let currentChapterData = null;
let focusMode = false;
let books = [];
let currentBook = null;
let currentChapter = 1;
let speechToken = 0;
let speaking = false;
let notes = [];
let favorites = [];
let lastReading = null;
let markers = [];
let editingContext = null;
let studiesRequest = 0;
let studiesLoadedFor = null;
let activeTab = "hoje";
let toastTimer = null;
let voicePrefs = { source: "local", localVoice: "", onlineVoice: "matilda", rate: 0.95 };
let audioPlayer = null;
// Leitura do capítulo inteiro com a voz do aparelho. A voz online
// (ElevenLabs) fica só no versículo do dia: um capítulo inteiro
// consumiria créditos a cada audição.
let chapterSpeech = {
	state: "idle", // idle | playing | paused
	token: 0,
	index: 0,
	verses: [],
	reference: "",
	rate: 0.95,
};
let pregeneratedDates = new Set();
let streak = { count: 0, last: "" };
let planProgress = {};
let todayPlanContext = null;
let readingScale = 1;
let currentTranslation = localStorage.getItem(TRANSLATION_KEY) || "bsl";
let translations = [];
let readingGoal = { enabled: false, dailyChapters: 1, streak: 0, lastDate: "" };
let stats = {
	totalChaptersRead: 0,
	totalVersesRead: 0,
	totalTimeMinutes: 0,
	favoriteBook: "",
	favoriteChapter: "",
	booksCompleted: [],
	lastUpdated: "",
};
let searchTimer = null;
let searchRequest = 0;
let activeStory = null;
let devotionalData = null;
let devotionalState = { completed: [], notes: {}, startedAt: "" };
let devotionalOpenDay = null;
let offlineBibleData = null;
let offlineSearchCorpus = null;
let offlinePreparing = false;

const NOTE_ICON =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 20h4L20 8l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>';

function setMessage(text) {
	elements.message.textContent = text;
	elements.toast.textContent = text;
	elements.toast.hidden = !text;
	if (toastTimer) window.clearTimeout(toastTimer);
	if (text) {
		toastTimer = window.setTimeout(() => {
			elements.toast.hidden = true;
		}, 3500);
	}
}

function updateStatus(active) {
	elements.status.textContent = active ? "Notificações ativadas ✅" : "Notificações desativadas";
	elements.status.className = `status ${active ? "status--on" : "status--off"}`;
	elements.enable.hidden = active;
	elements.disable.hidden = !active;
}

function loadVoicePrefs() {
	try {
		const stored = JSON.parse(localStorage.getItem(VOICE_KEY) ?? "{}");
		const rate = Number(stored?.rate);
		const storedVoice = stored?.onlineVoice;
		const migratedVoice =
			typeof storedVoice === "string" ? (LEGACY_ONLINE_VOICES[storedVoice] ?? storedVoice) : "";
		voicePrefs = {
			source: stored?.source === "online" ? "online" : "local",
			localVoice: typeof stored?.localVoice === "string" ? stored.localVoice : "",
			onlineVoice: ONLINE_VOICES.has(migratedVoice) ? migratedVoice : "matilda",
			rate: Number.isFinite(rate) && rate >= 0.8 && rate <= 1.2 ? rate : 0.95,
		};
	} catch {
		voicePrefs = { source: "local", localVoice: "", onlineVoice: "matilda", rate: 0.95 };
	}
}

function saveVoicePrefs() {
	try {
		localStorage.setItem(VOICE_KEY, JSON.stringify(voicePrefs));
	} catch {
		setMessage("Não foi possível salvar a preferência de voz.");
	}
}

const THEME_KEY = "biblia-diaria.theme";

function loadTheme() {
	try {
		const stored = localStorage.getItem(THEME_KEY);
		if (stored === "dark" || stored === "light") {
			document.documentElement.dataset.theme = stored;
		}
	} catch {
		// Tema padrão: light
	}
	updateThemeIcons();
}

function updateThemeIcons() {
	const isDark = document.documentElement.dataset.theme === "dark";
	if (elements.themeIconSun) elements.themeIconSun.style.display = isDark ? "block" : "none";
	if (elements.themeIconMoon) elements.themeIconMoon.style.display = isDark ? "none" : "block";
	if (elements.themeToggle) {
		elements.themeToggle.setAttribute(
			"aria-label",
			isDark ? "Ativar modo claro" : "Ativar modo escuro",
		);
	}
}

function toggleTheme() {
	const isDark = document.documentElement.dataset.theme === "dark";
	const next = isDark ? "light" : "dark";
	document.documentElement.dataset.theme = next;
	localStorage.setItem(THEME_KEY, next);
	updateThemeIcons();
}

/* ── Backup / Restore ── */

function collectAllData() {
	return {
		version: 1,
		exportedAt: new Date().toISOString(),
		notes: notes,
		favorites: favorites,
		markers: markers,
		planProgress: planProgress,
		devotional: devotionalState,
		lastReading: lastReading,
		readingScale: readingScale,
		voicePrefs: voicePrefs,
		theme: theme,
		streak: streak,
	};
}

function exportBackup() {
	try {
		const data = collectAllData();
		const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `lume-backup-${new Date().toISOString().slice(0, 10)}.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
		setBackupMessage("Backup exportado com sucesso!");
	} catch {
		setBackupMessage("Erro ao exportar backup.");
	}
}

function importBackup(file) {
	const reader = new FileReader();
	reader.onload = (event) => {
		try {
			const data = JSON.parse(event.target.result);
			if (!data || typeof data !== "object" || data.version !== 1) {
				setBackupMessage("Arquivo de backup inválido.");
				return;
			}
			if (Array.isArray(data.notes)) notes = data.notes;
			if (Array.isArray(data.favorites)) favorites = normalizeFavorites(data.favorites);
			if (data.lastReading && typeof data.lastReading === "object")
				lastReading = normalizeLastReading(data.lastReading);
			if (Array.isArray(data.markers)) markers = data.markers;
			if (data.planProgress && typeof data.planProgress === "object") {
				planProgress = data.planProgress;
				normalizePlanProgress();
			}
			if (data.devotional && typeof data.devotional === "object")
				devotionalState = normalizeDevotionalState(data.devotional);
			if (typeof data.readingScale === "number") readingScale = data.readingScale;
			if (data.voicePrefs && typeof data.voicePrefs === "object") voicePrefs = data.voicePrefs;
			if (data.theme === "light" || data.theme === "dark" || data.theme === "system")
				theme = data.theme;
			if (data.streak && typeof data.streak === "object") streak = data.streak;

			saveAllData();
			applyAllData();
			setBackupMessage("Backup restaurado com sucesso! Recarregando...");
			setTimeout(() => location.reload(), 1500);
		} catch {
			setBackupMessage("Erro ao ler arquivo de backup.");
		}
	};
	reader.readAsText(file);
}

function saveAllData() {
	try {
		localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
		localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites));
		localStorage.setItem(MARKER_KEY, JSON.stringify(markers));
		localStorage.setItem(PLANS_KEY, JSON.stringify(planProgress));
		localStorage.setItem(DEVOTIONAL_KEY, JSON.stringify(devotionalState));
		if (lastReading) localStorage.setItem(LAST_READING_KEY, JSON.stringify(lastReading));
		else localStorage.removeItem(LAST_READING_KEY);
		localStorage.setItem(READING_KEY, String(readingScale));
		localStorage.setItem(VOICE_KEY, JSON.stringify(voicePrefs));
		localStorage.setItem(THEME_KEY, theme);
		localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
	} catch {
		setMessage("Erro ao salvar dados.");
	}
}

function applyAllData() {
	applyReadingScale();
	applyVoicePrefs();
	updateThemeIcons();
	document.documentElement.dataset.theme =
		theme === "system"
			? window.matchMedia("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light"
			: theme;
	renderPlans();
	renderTodayPlan();
	renderDevotional();
	renderNotes();
	renderFavorites();
	renderContinueReading();
}

function setBackupMessage(text) {
	const el = document.querySelector("#backup-message");
	if (el) {
		el.textContent = text;
		el.hidden = !text;
	}
}

/** Data de Brasília no formato dos arquivos preparados (YYYY-MM-DD). */
function verseDateKey(date = new Date()) {
	const parts = dateKeyFormatter.formatToParts(date);
	const part = (type) => parts.find((item) => item.type === type)?.value ?? "";
	return `${part("year")}-${part("month")}-${part("day")}`;
}

/** Carrega a lista de dias com MP3 já gerado e incluído no projeto. */
async function loadPregeneratedAudio() {
	try {
		const response = await fetch(AUDIO_MANIFEST_URL, { cache: "no-cache" });
		if (!response.ok) return;
		const data = await response.json();
		if (data?.voice !== "matilda" || !Array.isArray(data.dates)) return;
		pregeneratedDates = new Set(data.dates.filter((date) => typeof date === "string"));
	} catch {
		pregeneratedDates = new Set();
	}
}

function loadStreak() {
	try {
		const stored = JSON.parse(localStorage.getItem(STREAK_KEY) ?? "{}");
		streak = {
			count: Number.isInteger(stored?.count) && stored.count > 0 ? stored.count : 0,
			last: typeof stored?.last === "string" ? stored.last : "",
		};
	} catch {
		streak = { count: 0, last: "" };
	}
}

/** Conta dias seguidos com o app aberto, sem servidor e sem login. */
function registerStreak() {
	const today = verseDateKey();
	if (streak.last === today) {
		renderStreak();
		return;
	}
	const yesterday = verseDateKey(new Date(Date.now() - 86_400_000));
	streak = {
		count: streak.last === yesterday ? streak.count + 1 : 1,
		last: today,
	};
	try {
		localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
	} catch {
		// A sequência é um extra: se o armazenamento falhar, o app segue normal.
	}
	renderStreak();
}

function renderStreak() {
	elements.streak.hidden = !streak.count;
	elements.streak.textContent = `Sequência de ${streak.count} ${streak.count === 1 ? "dia" : "dias"}`;
	elements.streak.title = `${streak.count} ${streak.count === 1 ? "dia seguido" : "dias seguidos"} de leitura`;
}

/** Progresso bruto (localStorage/backup); normalizado quando os planos chegam. */
function loadPlanProgress() {
	planProgress = {};
	try {
		const stored = JSON.parse(localStorage.getItem(PLANS_KEY) ?? "{}");
		if (stored && typeof stored === "object") planProgress = stored;
	} catch {
		planProgress = {};
	}
}

/** Descarta índices inválidos sem tocar no progresso válido já salvo. */
function normalizePlanProgress() {
	if (!readingPlans.length) return;
	const normalized = {};
	for (const plan of readingPlans) {
		const entry = planProgress[plan.id];
		if (!entry || typeof entry !== "object") continue;
		const completed = Array.isArray(entry.completed)
			? [
					...new Set(
						entry.completed.filter(
							(index) => Number.isInteger(index) && index >= 0 && index < plan.days.length,
						),
					),
				]
			: [];
		normalized[plan.id] = {
			completed,
			startedAt: typeof entry.startedAt === "string" ? entry.startedAt : "",
		};
	}
	planProgress = normalized;
}

function savePlanProgress() {
	try {
		localStorage.setItem(PLANS_KEY, JSON.stringify(planProgress));
	} catch {
		setMessage("Não foi possível salvar o progresso do plano.");
	}
}

async function loadPlans() {
	try {
		const response = await fetch("/api/plans");
		if (!response.ok) throw new Error("Planos indisponíveis.");
		const data = await response.json();
		readingPlans = (Array.isArray(data.plans) ? data.plans : []).filter(
			(plan) =>
				plan &&
				typeof plan.id === "string" &&
				Array.isArray(plan.days) &&
				plan.days.length &&
				plan.days.every(
					(day) =>
						day &&
						Array.isArray(day.readings) &&
						day.readings.length &&
						day.readings.every(
							(reading) =>
								reading && typeof reading.bookId === "string" && Number.isInteger(reading.chapter),
						),
				),
		);
	} catch {
		readingPlans = [];
	}
	normalizePlanProgress();
	renderPlans();
	renderTodayPlan();
}

function planNextIndex(plan) {
	const state = planProgress[plan.id];
	if (!state) return 0;
	for (let index = 0; index < plan.days.length; index++) {
		if (!state.completed.includes(index)) return index;
	}
	return -1;
}

function bookName(bookId) {
	return books.find((book) => book.id === bookId)?.name ?? bookId;
}

/**
 * "Mateus 1–3", "Mateus 28 · Marcos 1–2" ou, para leituras espaçadas,
 * "Salmos 1, 31, 61, 91, 121 · Provérbios 1".
 */
function planReadingsLabel(readings) {
	const groups = [];
	for (const reading of readings) {
		const last = groups[groups.length - 1];
		if (last && last.bookId === reading.bookId) last.chapters.push(reading.chapter);
		else groups.push({ bookId: reading.bookId, chapters: [reading.chapter] });
	}
	return groups
		.map((group) => {
			const chapters = group.chapters;
			const consecutive = chapters.every(
				(chapter, index) => index === 0 || chapter === chapters[index - 1] + 1,
			);
			const range =
				chapters.length > 1 && consecutive
					? `${chapters[0]}–${chapters[chapters.length - 1]}`
					: chapters.join(", ");
			return `${bookName(group.bookId)} ${range}`;
		})
		.join(" · ");
}

function planDayLabel(day) {
	const readings = planReadingsLabel(day.readings);
	return day.title ? `${day.title} · ${readings}` : readings;
}

function renderPlans() {
	if (!readingPlans.length) {
		elements.plansList.textContent = "Carregando planos…";
		elements.plansCount.textContent = "";
		return;
	}
	const cards = readingPlans.map((plan) => {
		const state = planProgress[plan.id];
		const completed = state?.completed ?? [];
		const next = planNextIndex(plan);
		const finished = next === -1;

		const card = document.createElement("article");
		card.className = "plan";

		const head = document.createElement("div");
		head.className = "plan__head";
		const title = document.createElement("p");
		title.className = "plan__title";
		title.textContent = plan.title;
		const count = document.createElement("span");
		count.className = "plan__count";
		count.textContent = `${completed.length}/${plan.days.length}`;
		head.append(title, count);

		const meta = document.createElement("p");
		meta.className = "plan__meta";
		meta.textContent = plan.meta || `${plan.days.length} dias`;

		const description = document.createElement("p");
		description.className = "plan__desc";
		description.textContent = plan.description;

		// Planos curtos mostram pontinhos; os longos, uma barra de progresso.
		let progress;
		if (plan.days.length <= 14) {
			progress = document.createElement("div");
			progress.className = "plan__dots";
			progress.setAttribute("aria-hidden", "true");
			plan.days.forEach((_, index) => {
				const dot = document.createElement("span");
				dot.className = "plan__dot";
				if (completed.includes(index)) dot.classList.add("plan__dot--done");
				else if (state && index === next) dot.classList.add("plan__dot--current");
				progress.append(dot);
			});
		} else {
			progress = document.createElement("div");
			progress.className = "plan__progress";
			progress.setAttribute("aria-hidden", "true");
			const bar = document.createElement("span");
			bar.style.width = `${(completed.length / plan.days.length) * 100}%`;
			progress.append(bar);
		}

		const actions = document.createElement("div");
		actions.className = "actions";
		const primary = document.createElement("button");
		primary.type = "button";
		primary.className = "button";
		if (finished) {
			primary.textContent = "Recomeçar";
			primary.addEventListener("click", () => resetPlan(plan));
		} else if (!state) {
			primary.textContent = "Começar";
			primary.addEventListener("click", () => void openPlanDay(plan, 0));
		} else {
			primary.textContent = `Continuar · dia ${next + 1}`;
			primary.addEventListener("click", () => void openPlanDay(plan, next));
		}
		actions.append(primary);

		const details = document.createElement("details");
		details.className = "plan__details";
		const summary = document.createElement("summary");
		summary.textContent = finished ? "Plano concluído" : `Ver os ${plan.days.length} dias`;
		const list = document.createElement("ol");
		list.className = "plan__days";
		plan.days.forEach((day, index) => {
			const item = document.createElement("li");
			const button = document.createElement("button");
			button.type = "button";
			button.className = "plan__day";
			if (completed.includes(index)) button.classList.add("plan__day--done");
			const check = document.createElement("span");
			check.className = "plan__day-check";
			check.textContent = completed.includes(index) ? "✓" : String(index + 1);
			const label = document.createElement("span");
			label.textContent = planDayLabel(day);
			button.append(check, label);
			button.addEventListener("click", () => void openPlanDay(plan, index));
			item.append(button);
			list.append(item);
		});
		details.append(summary, list);

		card.append(head, meta, description, progress, actions, details);
		return card;
	});

	elements.plansList.replaceChildren(...cards);
	const active = readingPlans.filter(
		(plan) => planProgress[plan.id] && planNextIndex(plan) >= 0,
	).length;
	elements.plansCount.textContent = active ? `${active} em andamento` : "";
}

function storySvg(story) {
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("viewBox", "0 0 64 64");
	svg.setAttribute("fill", "none");
	svg.setAttribute("stroke", "currentColor");
	svg.setAttribute("stroke-width", "2.2");
	svg.setAttribute("stroke-linecap", "round");
	svg.setAttribute("stroke-linejoin", "round");
	svg.setAttribute("aria-hidden", "true");
	svg.setAttribute("focusable", "false");
	svg.innerHTML = story.art;
	return svg;
}

function renderStories(stories) {
	if (!stories.length) {
		elements.storiesList.textContent = "Nenhuma história disponível.";
		return;
	}

	const cards = stories.map((story) => {
		const card = document.createElement("button");
		card.type = "button";
		card.className = "story";
		card.setAttribute("aria-label", `Abrir ${story.title} — ${story.reference}`);

		const frame = document.createElement("span");
		frame.className = "story__frame";
		const art = document.createElement("span");
		art.className = "story__art";
		art.append(storySvg(story));
		frame.append(art);

		const title = document.createElement("span");
		title.className = "story__title";
		title.textContent = story.title;

		const reference = document.createElement("span");
		reference.className = "story__ref";
		reference.textContent = `${story.reference} · ${story.minutes} min`;

		card.append(frame, title, reference);
		card.addEventListener("click", () => openStory(story));
		return card;
	});

	elements.storiesList.replaceChildren(...cards);
}

async function loadStories() {
	try {
		const response = await fetch("/api/stories");
		if (!response.ok) throw new Error("Histórias indisponíveis.");
		const data = await response.json();
		renderStories(Array.isArray(data.stories) ? data.stories : []);
	} catch {
		elements.storiesList.textContent = "Não foi possível carregar as histórias.";
	}
}

function openStory(story) {
	activeStory = story;
	elements.storyDialogTitle.textContent = story.title;
	elements.storyDialogRef.textContent = `${story.reference} · ${story.minutes} min de leitura`;
	elements.storyDialogText.textContent = story.summary;
	elements.storyDialogArt.replaceChildren(storySvg(story));
	if (typeof elements.storyDialog.showModal === "function") {
		elements.storyDialog.showModal();
	} else {
		elements.storyDialog.setAttribute("open", "");
	}
}

function closeStory() {
	if (typeof elements.storyDialog.close === "function") {
		elements.storyDialog.close();
	} else {
		elements.storyDialog.removeAttribute("open");
	}
}

function readActiveStory() {
	const story = activeStory;
	if (!story) return;
	closeStory();
	void openChapter(story.bookId, story.chapter, story.verse);
}

function resetPlan(plan) {
	delete planProgress[plan.id];
	savePlanProgress();
	renderPlans();
	renderTodayPlan();
	setMessage("Plano reiniciado.");
}

async function openPlanDay(plan, index) {
	const day = plan.days[index];
	if (!day || !day.readings.length) return;
	const state = planProgress[plan.id] ?? { completed: [], startedAt: "" };
	const wasDone = state.completed.includes(index);
	if (!state.startedAt) state.startedAt = new Date().toISOString();
	if (!wasDone) {
		state.completed.push(index);
		incrementGoalProgress();
		for (const reading of day.readings) recordChapterRead(reading.bookId, reading.chapter);
	}
	planProgress[plan.id] = state;
	savePlanProgress();
	renderPlans();
	const first = day.readings[0];
	await openChapter(first.bookId, first.chapter);
	renderTodayPlan();
	if (!wasDone) setMessage(`Dia ${index + 1} de ${plan.days.length} concluído.`);
}

function renderTodayPlan() {
	const active = readingPlans
		.map((plan) => ({ plan, index: planNextIndex(plan) }))
		.filter((entry) => planProgress[entry.plan.id] && entry.index >= 0)
		.sort((left, right) =>
			(planProgress[right.plan.id]?.startedAt ?? "").localeCompare(
				planProgress[left.plan.id]?.startedAt ?? "",
			),
		)[0];

	if (!active) {
		todayPlanContext = null;
		elements.todayPlan.hidden = true;
		return;
	}

	const { plan, index } = active;
	const day = plan.days[index];
	const state = planProgress[plan.id];
	todayPlanContext = { plan, index };

	elements.todayPlan.hidden = false;
	elements.todayPlanTitle.textContent = plan.title;
	elements.todayPlanNext.textContent = planDayLabel(day);
	elements.todayPlanMeta.textContent = `Dia ${index + 1} de ${plan.days.length} · ${
		state.completed.length === 1 ? "1 dia concluído" : `${state.completed.length} dias concluídos`
	}`;
	elements.todayPlanBar.style.width = `${(state.completed.length / plan.days.length) * 100}%`;
	elements.todayPlanOpen.textContent = `Ler dia ${index + 1}`;
}

/** Estado do devocional: dias concluídos e anotação de cada dia, neste aparelho. */
function normalizeDevotionalState(value) {
	const completed = Array.isArray(value?.completed)
		? [
				...new Set(value.completed.filter((day) => Number.isInteger(day) && day >= 1 && day <= 30)),
			].sort((a, b) => a - b)
		: [];
	const notes = {};
	if (value?.notes && typeof value.notes === "object") {
		for (const [day, text] of Object.entries(value.notes)) {
			const number = Number(day);
			if (Number.isInteger(number) && number >= 1 && number <= 30 && typeof text === "string") {
				notes[number] = text;
			}
		}
	}
	return {
		completed,
		notes,
		startedAt: typeof value?.startedAt === "string" ? value.startedAt : "",
	};
}

function loadDevotionalState() {
	try {
		devotionalState = normalizeDevotionalState(
			JSON.parse(localStorage.getItem(DEVOTIONAL_KEY) ?? "{}"),
		);
	} catch {
		devotionalState = { completed: [], notes: {}, startedAt: "" };
	}
}

function saveDevotionalState() {
	try {
		localStorage.setItem(DEVOTIONAL_KEY, JSON.stringify(devotionalState));
	} catch {
		setMessage("Não foi possível salvar o progresso do devocional.");
	}
}

/** Primeiro dia ainda não concluído (1–30), ou null se a jornada acabou. */
function devotionalNextDay() {
	for (let day = 1; day <= 30; day++) {
		if (!devotionalState.completed.includes(day)) return day;
	}
	return null;
}

async function loadDevotional() {
	try {
		const response = await fetch(apiUrl("/api/devotional"));
		if (!response.ok) throw new Error("Devocional indisponível.");
		const data = await response.json();
		if (!Array.isArray(data.days) || !Array.isArray(data.parts)) {
			throw new Error("Devocional indisponível.");
		}
		devotionalData = data;
	} catch {
		devotionalData = null;
	}
	renderDevotional();
}

function renderDevotional() {
	renderDevotionalToday();
	if (!devotionalData) {
		elements.devotionalMap.textContent = "Não foi possível carregar o devocional.";
		elements.devotionalMeta.textContent = "";
		return;
	}
	elements.devotionalIntro.textContent = devotionalData.intro;
	elements.devotionalEncouragement.textContent = devotionalData.encouragement;
	const done = devotionalState.completed.length;
	elements.devotionalBar.style.width = `${(done / 30) * 100}%`;
	elements.devotionalMeta.textContent =
		done === 30
			? "Jornada concluída — 30 de 30 dias. Que a luz continue brilhando."
			: done === 0
				? "30 dias, 4 partes, uma luz. Comece pelo Dia 1, sem pressa."
				: `${done} de 30 dias concluídos · próximo: Dia ${devotionalNextDay()}`;
	if (devotionalOpenDay === null) renderDevotionalMap();
	else renderDevotionalDay(devotionalOpenDay);
}

function renderDevotionalToday() {
	if (!devotionalData) {
		elements.todayDevotional.hidden = true;
		return;
	}
	const done = devotionalState.completed.length;
	const next = devotionalNextDay();
	elements.todayDevotional.hidden = false;
	elements.todayDevotionalTitle.textContent = devotionalData.title;
	elements.todayDevotionalBar.style.width = `${(done / 30) * 100}%`;
	if (next === null) {
		elements.todayDevotionalNext.textContent =
			"Jornada concluída. Releia o dia que mais falou com você.";
		elements.todayDevotionalMeta.textContent = "30 de 30 dias concluídos";
		elements.todayDevotionalOpen.textContent = "Rever a jornada";
	} else {
		const day = devotionalData.days.find((item) => item.day === next);
		elements.todayDevotionalNext.textContent = `Dia ${next} · ${day?.title ?? ""}${
			day?.verse ? ` — ${day.verse.reference}` : ""
		}`;
		elements.todayDevotionalMeta.textContent =
			done === 0 ? "Cinco minutos por dia, um passo de cada vez." : `${done} de 30 dias concluídos`;
		elements.todayDevotionalOpen.textContent =
			done === 0 ? "Começar o Dia 1" : `Continuar · Dia ${next}`;
	}
}

/** Mapa da jornada: 4 partes, 30 dias, todos abertos — sem trava nem culpa. */
function renderDevotionalMap() {
	elements.devotionalDay.hidden = true;
	elements.devotionalMap.hidden = false;
	const next = devotionalNextDay();
	const sections = devotionalData.parts.map((part) => {
		const section = document.createElement("section");
		section.className = "devotional-part";

		const head = document.createElement("div");
		head.className = "devotional-part__head";
		const title = document.createElement("h3");
		title.textContent = part.title;
		const range = document.createElement("span");
		range.className = "devotional-part__range";
		range.textContent = `Dias ${part.from}–${part.to} · ${part.anchorReference}`;
		head.append(title, range);

		const description = document.createElement("p");
		description.className = "devotional-part__desc";
		description.textContent = part.description;

		const grid = document.createElement("div");
		grid.className = "devotional-days";
		for (const day of devotionalData.days.filter((item) => item.partId === part.id)) {
			const done = devotionalState.completed.includes(day.day);
			const button = document.createElement("button");
			button.type = "button";
			button.className = "devotional-day-chip";
			if (done) button.classList.add("devotional-day-chip--done");
			if (day.day === next) button.classList.add("devotional-day-chip--next");
			button.setAttribute(
				"aria-label",
				`Dia ${day.day}: ${day.title}${done ? " (concluído)" : day.day === next ? " (próximo)" : ""}`,
			);
			const number = document.createElement("span");
			number.className = "devotional-day-chip__number";
			number.textContent = done ? "✓" : String(day.day);
			const label = document.createElement("span");
			label.className = "devotional-day-chip__title";
			label.textContent = day.title;
			button.append(number, label);
			button.addEventListener("click", () => openDevotionalDay(day.day));
			grid.append(button);
		}

		section.append(head, description, grid);
		return section;
	});
	elements.devotionalMap.replaceChildren(...sections);
}

function openDevotionalDay(day) {
	devotionalOpenDay = day;
	if (!devotionalState.startedAt) {
		devotionalState.startedAt = new Date().toISOString();
		saveDevotionalState();
	}
	renderDevotional();
	elements.devotionalDay.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeDevotionalDay() {
	devotionalOpenDay = null;
	renderDevotional();
}

/** Página do dia, no formato do livro: versículo, reflexão, oração, anotação. */
function renderDevotionalDay(dayNumber) {
	const day = devotionalData.days.find((item) => item.day === dayNumber);
	if (!day) {
		closeDevotionalDay();
		return;
	}
	const part = devotionalData.parts.find((item) => item.id === day.partId);
	const done = devotionalState.completed.includes(day.day);

	elements.devotionalMap.hidden = true;
	elements.devotionalDay.hidden = false;

	const back = document.createElement("button");
	back.type = "button";
	back.className = "button button--ghost devotional-page__back";
	back.textContent = "‹ Mapa da jornada";
	back.addEventListener("click", closeDevotionalDay);

	const eyebrow = document.createElement("p");
	eyebrow.className = "devotional-page__eyebrow";
	eyebrow.textContent = part ? `${part.title} · Dia ${day.day} de 30` : `Dia ${day.day} de 30`;

	const title = document.createElement("h3");
	title.className = "devotional-page__title";
	title.textContent = day.title;

	const verseCard = document.createElement("figure");
	verseCard.className = "devotional-verse";
	const verseText = document.createElement("blockquote");
	verseText.textContent = day.verse ? `“${day.verse.text.trim()}”` : "";
	const verseRef = document.createElement("figcaption");
	verseRef.textContent = day.verse?.reference ?? "";
	verseCard.append(verseText, verseRef);

	const reflectionLabel = document.createElement("p");
	reflectionLabel.className = "devotional-page__label";
	reflectionLabel.textContent = "Reflexão";
	const reflection = document.createElement("p");
	reflection.className = "devotional-page__text";
	reflection.textContent = day.reflection;

	const prayerLabel = document.createElement("p");
	prayerLabel.className = "devotional-page__label";
	prayerLabel.textContent = "Oração";
	const prayer = document.createElement("p");
	prayer.className = "devotional-page__prayer";
	prayer.textContent = day.prayer;

	const noteLabel = document.createElement("label");
	noteLabel.className = "devotional-page__label";
	noteLabel.htmlFor = "devotional-note";
	noteLabel.textContent = "Para anotar";
	const note = document.createElement("textarea");
	note.id = "devotional-note";
	note.className = "devotional-page__note";
	note.rows = 4;
	note.placeholder = "O que Deus falou com você hoje?";
	note.value = devotionalState.notes[day.day] ?? "";
	note.addEventListener("input", () => {
		if (note.value.trim()) devotionalState.notes[day.day] = note.value;
		else delete devotionalState.notes[day.day];
		saveDevotionalState();
	});
	const noteHint = document.createElement("p");
	noteHint.className = "devotional-page__note-hint";
	noteHint.textContent = "Sua anotação fica neste aparelho e entra no backup.";

	const actions = document.createElement("div");
	actions.className = "actions devotional-page__actions";
	const toggle = document.createElement("button");
	toggle.type = "button";
	toggle.className = done ? "button button--ghost" : "button";
	toggle.textContent = done ? "Concluído ✓ · desfazer" : "Marcar como concluído";
	toggle.setAttribute("aria-pressed", String(done));
	toggle.addEventListener("click", () => toggleDevotionalDay(day.day));
	actions.append(toggle);
	if (day.verse) {
		const open = document.createElement("button");
		open.type = "button";
		open.className = "button button--ghost";
		open.textContent = "Ver na Bíblia";
		open.addEventListener("click", () => {
			void openChapter(day.verse.bookId, day.verse.chapter, day.verse.verse);
		});
		actions.append(open);
		const share = document.createElement("button");
		share.type = "button";
		share.className = "button button--ghost";
		share.textContent = "Compartilhar";
		share.setAttribute("aria-label", "Compartilhar versículo como imagem");
		share.addEventListener("click", () => {
			void shareVerseCard({
				text: day.verse.text,
				reference: day.verse.reference,
				eyebrow: `Devocional · Dia ${day.day}`,
				title: `LUME · Devocional, dia ${day.day}`,
				url: `${location.origin}/?book=${day.verse.bookId}&chapter=${day.verse.chapter}&verse=${day.verse.verse}`,
			});
		});
		actions.append(share);
	}

	const nav = document.createElement("div");
	nav.className = "devotional-page__nav";
	const prev = document.createElement("button");
	prev.type = "button";
	prev.className = "button button--ghost";
	prev.textContent = "‹ Dia anterior";
	prev.disabled = day.day <= 1;
	prev.addEventListener("click", () => openDevotionalDay(day.day - 1));
	const next = document.createElement("button");
	next.type = "button";
	next.className = "button button--ghost";
	next.textContent = "Próximo dia ›";
	next.disabled = day.day >= 30;
	next.addEventListener("click", () => openDevotionalDay(day.day + 1));
	nav.append(prev, next);

	elements.devotionalDay.replaceChildren(
		back,
		eyebrow,
		title,
		verseCard,
		reflectionLabel,
		reflection,
		prayerLabel,
		prayer,
		noteLabel,
		note,
		noteHint,
		actions,
		nav,
	);
}

function toggleDevotionalDay(day) {
	const done = devotionalState.completed.includes(day);
	devotionalState.completed = done
		? devotionalState.completed.filter((item) => item !== day)
		: [...devotionalState.completed, day].sort((a, b) => a - b);
	saveDevotionalState();
	renderDevotional();
	if (!done) {
		setMessage(
			day === 30
				? "Jornada concluída. Que a luz continue brilhando."
				: `Dia ${day} concluído. Até amanhã, sem pressa.`,
		);
	}
}

function loadReadingPrefs() {
	try {
		const stored = Number(localStorage.getItem(READING_KEY));
		readingScale = [0.9, 1, 1.15, 1.3].includes(stored) ? stored : 1;
	} catch {
		readingScale = 1;
	}
	applyReadingScale();
}

function applyReadingScale() {
	document.documentElement.style.setProperty("--reader-scale", String(readingScale));
	for (const button of elements.fontSize.querySelectorAll("button")) {
		const active = Number(button.dataset.size) === readingScale;
		button.classList.toggle("font-size__button--active", active);
		button.setAttribute("aria-pressed", String(active));
	}
}

function loadGoal() {
	try {
		const stored = JSON.parse(localStorage.getItem(GOAL_KEY) ?? "{}");
		readingGoal = {
			enabled: Boolean(stored.enabled),
			dailyChapters:
				Number.isInteger(stored.dailyChapters) && stored.dailyChapters > 0
					? stored.dailyChapters
					: 1,
			streak: Number.isInteger(stored.streak) ? stored.streak : 0,
			lastDate: typeof stored.lastDate === "string" ? stored.lastDate : "",
		};
	} catch {
		readingGoal = { enabled: false, dailyChapters: 1, streak: 0, lastDate: "" };
	}
	updateGoalUI();
}

function saveGoal() {
	try {
		localStorage.setItem(GOAL_KEY, JSON.stringify(readingGoal));
	} catch {
		setMessage("Erro ao salvar meta de leitura.");
	}
}

function updateGoalStreak() {
	if (!readingGoal.enabled) return;
	const today = verseDateKey();
	if (readingGoal.lastDate === today) return;
	const yesterday = verseDateKey(new Date(Date.now() - 86_400_000));
	readingGoal.streak = readingGoal.lastDate === yesterday ? readingGoal.streak + 1 : 1;
	readingGoal.lastDate = today;
	saveGoal();
	updateGoalUI();
}

function updateGoalUI() {
	if (!elements.goalEnable) return;
	elements.goalEnable.checked = readingGoal.enabled;
	elements.goalChapters.value = readingGoal.dailyChapters;
	elements.goalStreak.textContent = readingGoal.streak;
}

function updateStatsUI() {
	if (!elements.statChapters) return;
	elements.statChapters.textContent = stats.totalChaptersRead.toLocaleString("pt-BR");
	elements.statVerses.textContent = stats.totalVersesRead.toLocaleString("pt-BR");
	elements.statTime.textContent = stats.totalTimeMinutes.toLocaleString("pt-BR");
	elements.statBooks.textContent = stats.booksCompleted.length.toLocaleString("pt-BR");
	elements.statFavBook.textContent = stats.favoriteBook || "—";
	elements.statFavChapter.textContent = stats.favoriteChapter || "—";
}

function toggleGoal() {
	readingGoal.enabled = elements.goalEnable.checked;
	readingGoal.dailyChapters = Number(elements.goalChapters.value);
	saveGoal();
	updateGoalUI();
	if (readingGoal.enabled) updateGoalStreak();
	setMessage(readingGoal.enabled ? "Meta de leitura ativada!" : "Meta de leitura desativada.");
}

function toggleFocusMode() {
	focusMode = !focusMode;
	document.body.classList.toggle("focus-mode", focusMode);
	if (elements.focusModeBtn) {
		elements.focusModeBtn.setAttribute(
			"aria-label",
			focusMode ? "Sair do modo foco" : "Entrar no modo foco",
		);
		elements.focusModeBtn.setAttribute("title", focusMode ? "Sair do modo foco" : "Modo foco");
	}
	setMessage(focusMode ? "Modo foco ativado" : "Modo foco desativado");
}

function loadStats() {
	try {
		const stored = JSON.parse(localStorage.getItem(STATS_KEY) ?? "{}");
		stats = {
			totalChaptersRead: Number.isInteger(stored.totalChaptersRead) ? stored.totalChaptersRead : 0,
			totalVersesRead: Number.isInteger(stored.totalVersesRead) ? stored.totalVersesRead : 0,
			totalTimeMinutes: Number.isInteger(stored.totalTimeMinutes) ? stored.totalTimeMinutes : 0,
			favoriteBook: typeof stored.favoriteBook === "string" ? stored.favoriteBook : "",
			favoriteChapter: typeof stored.favoriteChapter === "string" ? stored.favoriteChapter : "",
			booksCompleted: Array.isArray(stored.booksCompleted) ? stored.booksCompleted : [],
			lastUpdated: typeof stored.lastUpdated === "string" ? stored.lastUpdated : "",
		};
	} catch {
		stats = {
			totalChaptersRead: 0,
			totalVersesRead: 0,
			totalTimeMinutes: 0,
			favoriteBook: "",
			favoriteChapter: "",
			booksCompleted: [],
			lastUpdated: "",
		};
	}
	updateStatsUI();
}

function saveStats() {
	try {
		localStorage.setItem(STATS_KEY, JSON.stringify(stats));
	} catch {
		setMessage("Erro ao salvar estatísticas.");
	}
}

function recordChapterRead(bookId, _chapter) {
	stats.totalChaptersRead++;
	stats.lastUpdated = new Date().toISOString();
	if (!stats.booksCompleted.includes(bookId)) {
		stats.booksCompleted.push(bookId);
	}
	saveStats();
}

// Reserved for future use
function _recordVersesRead(count) {
	stats.totalVersesRead += count;
	saveStats();
}

function _recordReadingTime(minutes) {
	stats.totalTimeMinutes += minutes;
	saveStats();
}

function incrementGoalProgress() {
	if (!readingGoal.enabled) return;
	// Called when a chapter is completed
	updateGoalStreak();
}

function shortDateLabel(dateKey) {
	const date = new Date(`${dateKey}T12:00:00Z`);
	if (Number.isNaN(date.getTime())) return dateKey;
	return new Intl.DateTimeFormat("pt-BR", {
		timeZone: "UTC",
		weekday: "short",
		day: "numeric",
		month: "short",
	}).format(date);
}

function renderWeek(history) {
	if (!Array.isArray(history) || history.length < 2) {
		elements.week.hidden = true;
		return;
	}

	const items = history.slice(1).map((entry) => {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "week__item";

		const date = document.createElement("span");
		date.className = "week__date";
		date.textContent = shortDateLabel(entry.date);

		const reference = document.createElement("span");
		reference.className = "week__reference";
		reference.textContent = entry.verse.reference;

		const text = document.createElement("span");
		text.className = "week__text";
		text.textContent =
			entry.verse.text.length > 120 ? `${entry.verse.text.slice(0, 119)}…` : entry.verse.text;

		button.append(date, reference, text);
		button.addEventListener("click", () => {
			void openChapter(entry.verse.bookId, entry.verse.chapter, entry.verse.verse);
		});
		return button;
	});

	elements.weekList.replaceChildren(...items);
	elements.week.hidden = false;
}

function clearSearchResults() {
	searchRequest++;
	elements.searchResults.hidden = true;
	elements.searchResults.replaceChildren();
}

function renderSearchResults(data) {
	const results = Array.isArray(data.results) ? data.results : [];
	elements.searchResults.replaceChildren();

	if (!results.length) {
		const message = document.createElement("p");
		message.className = "search__empty";
		message.textContent = `Nenhum versículo encontrado para “${data.query ?? ""}”.`;
		elements.searchResults.append(message);
		return;
	}

	const count = document.createElement("p");
	count.className = "search__count";
	const total = Number(data.total) || results.length;
	const shown = total > results.length ? ` · mostrando ${results.length}` : "";
	count.textContent = `${total.toLocaleString("pt-BR")} ${
		total === 1 ? "versículo encontrado" : "versículos encontrados"
	}${shown}`;
	elements.searchResults.append(count);

	for (const verse of results) {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "search__result";

		const reference = document.createElement("span");
		reference.className = "search__reference";
		reference.textContent = verse.reference;

		const snippet = document.createElement("span");
		snippet.className = "search__snippet";
		snippet.textContent = verse.text.length > 150 ? `${verse.text.slice(0, 149)}…` : verse.text;

		button.append(reference, snippet);
		button.addEventListener("click", () => {
			elements.bibleQuery.value = "";
			clearSearchResults();
			void openChapter(verse.bookId, verse.chapter, verse.verse);
		});
		elements.searchResults.append(button);
	}
}

async function runSearch() {
	const query = elements.bibleQuery.value.trim();
	if (query.length < 2) {
		clearSearchResults();
		return;
	}

	const request = ++searchRequest;
	elements.searchResults.hidden = false;
	elements.searchResults.textContent = "Buscando…";

	try {
		const response = await fetch(apiUrl(`/api/bible/search?q=${encodeURIComponent(query)}`));
		if (!response.ok) throw new Error("Falha na busca.");
		const data = await response.json();
		if (request !== searchRequest) return;
		renderSearchResults(data);
	} catch {
		if (request !== searchRequest) return;
		const local = await offlineSearch(query);
		if (request !== searchRequest) return;
		if (local) {
			renderSearchResults(local);
			return;
		}
		elements.searchResults.replaceChildren();
		const message = document.createElement("p");
		message.className = "search__empty";
		message.textContent = "Não foi possível buscar agora.";
		elements.searchResults.append(message);
	}
}

function portugueseVoices() {
	if (!("speechSynthesis" in window)) return [];
	return speechSynthesis.getVoices().filter((item) => item.lang.toLowerCase().startsWith("pt"));
}

function updateVoiceStatus() {
	if (voicePrefs.source === "online") {
		elements.voiceStatus.textContent = `Voz ativa ${ONLINE_VOICE_NAMES[voicePrefs.onlineVoice] ?? "online"}`;
		return;
	}
	const count = portugueseVoices().length;
	elements.voiceStatus.textContent = count
		? `${count} ${count === 1 ? "voz portuguesa" : "vozes portuguesas"} disponível(is) no aparelho.`
		: "Nenhuma voz portuguesa detectada. Instale uma em Configurações → Acessibilidade → Síntese de texto.";
}

function fillLocalVoices() {
	const automatic = new Option("Automática (pt-BR)", "");
	const options = portugueseVoices().map(
		(voice) => new Option(`${voice.name} (${voice.lang})`, voice.voiceURI),
	);
	elements.localVoice.replaceChildren(automatic, ...options);
	// Alguns navegadores só populam as vozes depois do evento voiceschanged.
	if (options.length && !options.some((option) => option.value === voicePrefs.localVoice)) {
		voicePrefs.localVoice = "";
	}
	elements.localVoice.value = voicePrefs.localVoice;
	updateVoiceStatus();
}

function applyVoicePrefs() {
	elements.voiceSource.value = voicePrefs.source;
	elements.onlineVoice.value = voicePrefs.onlineVoice;
	elements.speechRate.value = String(voicePrefs.rate);
	elements.rateValue.textContent = `${voicePrefs.rate.toLocaleString("pt-BR", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})}×`;
	if (elements.chapterRate) {
		const options = [...elements.chapterRate.options].map((option) => Number(option.value));
		const nearest = options.reduce((best, value) =>
			Math.abs(value - voicePrefs.rate) < Math.abs(best - voicePrefs.rate) ? value : best,
		);
		elements.chapterRate.value = String(nearest);
		chapterSpeech.rate = nearest;
	}
	elements.localVoiceField.hidden = voicePrefs.source !== "local";
	elements.onlineVoiceField.hidden = voicePrefs.source !== "online";
	updateVoiceStatus();
}

function updateUrl() {
	const params = new URLSearchParams();
	if (activeTab !== "hoje") params.set("tab", activeTab);
	if (currentBook) {
		params.set("book", currentBook.id);
		params.set("chapter", String(currentChapter));
	}
	const query = params.toString();
	history.replaceState(null, "", query ? `?${query}` : location.pathname);
}

function showTab(name, scroll = true) {
	const panel = document.querySelector(`[data-panel="${name}"]`);
	if (!panel) return;

	activeTab = name;
	for (const item of document.querySelectorAll("[data-panel]")) {
		item.hidden = item !== panel;
	}
	for (const tab of document.querySelectorAll("[data-tab]")) {
		const selected = tab.dataset.tab === name;
		tab.classList.toggle("tab--active", selected);
		tab.setAttribute("aria-selected", String(selected));
	}

	if (name !== "hoje") stopDailySpeech();
	if (name !== "biblia") stopChapterSpeech();
	if (scroll) window.scrollTo(0, 0);
	updateUrl();

	if (name === "estudos" && currentBook) void loadStudies(currentBook.id, currentChapter);
}

function normalize(value) {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase();
}

function urlBase64ToUint8Array(base64String) {
	const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
	const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
	const raw = atob(base64);
	return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}

function apiUrl(path) {
	const url = new URL(path, location.origin);
	if (currentTranslation && currentTranslation !== "bsl") {
		url.searchParams.set("translation", currentTranslation);
	}
	return url.pathname + url.search;
}

/**
 * Offline: a Bíblia completa é baixada uma vez (~1,3 MB comprimido) e
 * guardada pelo service worker; leitura e busca caem para essa cópia
 * local quando a rede falha. Os nomes de cache espelham public/sw.js.
 */
const OFFLINE_DATA_CACHE = "lume-data-v1";

function offlineBibleUrl() {
	return apiUrl("/api/bible/offline");
}

async function offlineCacheHas(url) {
	if (!("caches" in window)) return false;
	try {
		return Boolean(await caches.match(url));
	} catch {
		return false;
	}
}

async function updateOfflineStatus() {
	if (!elements.offlineStatus) return;
	if (!("serviceWorker" in navigator) || !("caches" in window)) {
		elements.offlineStatus.textContent = "Este navegador não suporta uso offline.";
		if (elements.offlineDownload) elements.offlineDownload.hidden = true;
		return;
	}
	const [bibleReady, shellReady] = await Promise.all([
		offlineCacheHas(offlineBibleUrl()),
		offlineCacheHas("/index.html"),
	]);
	if (bibleReady && shellReady) {
		elements.offlineStatus.textContent = "Pronto para uso offline ✓";
		elements.offlineStatus.className = "status status--on";
		if (elements.offlineDownload) {
			elements.offlineDownload.textContent = "Atualizar download offline";
			elements.offlineDownload.disabled = false;
		}
	} else if (offlinePreparing) {
		elements.offlineStatus.textContent = "Baixando a Bíblia para uso offline…";
		elements.offlineStatus.className = "status";
		if (elements.offlineDownload) elements.offlineDownload.disabled = true;
	} else {
		elements.offlineStatus.textContent = navigator.onLine
			? "Ainda não baixado neste aparelho."
			: "Sem conexão e sem download offline neste aparelho.";
		elements.offlineStatus.className = "status status--off";
		if (elements.offlineDownload) {
			elements.offlineDownload.textContent = "Baixar Bíblia para uso offline";
			elements.offlineDownload.disabled = !navigator.onLine;
		}
	}
}

/** Baixa Bíblia completa + dados centrais para o cache do service worker. */
async function prepareOffline({ force = false } = {}) {
	if (!("caches" in window) || offlinePreparing) return;
	if (!navigator.onLine && !force) {
		void updateOfflineStatus();
		return;
	}
	offlinePreparing = true;
	void updateOfflineStatus();
	try {
		const cache = await caches.open(OFFLINE_DATA_CACHE);
		const urls = [
			offlineBibleUrl(),
			apiUrl("/api/verse"),
			apiUrl("/api/devotional"),
			"/api/stories",
			"/api/plans",
			"/api/bible/translations",
			apiUrl("/api/bible/books"),
		];
		for (const url of urls) {
			if (force) await cache.delete(url);
			if (!(await cache.match(url))) {
				await cache.add(url);
			}
		}
		offlineBibleData = null;
		offlineSearchCorpus = null;
		// Pede ao navegador para não apagar o download por falta de espaço.
		try {
			await navigator.storage?.persist?.();
		} catch {}
		if (elements.offlineMessage) {
			elements.offlineMessage.textContent =
				"Bíblia, devocional e versículo guardados neste aparelho.";
		}
	} catch {
		if (elements.offlineMessage) {
			elements.offlineMessage.textContent =
				"Não foi possível baixar agora. Verifique a conexão e tente de novo.";
		}
	} finally {
		offlinePreparing = false;
		void updateOfflineStatus();
	}
}

/** Cópia local da Bíblia completa (do cache), ou null se não baixada. */
async function loadOfflineBibleData() {
	if (offlineBibleData) return offlineBibleData;
	try {
		const response = await fetch(offlineBibleUrl());
		if (!response.ok) return null;
		const data = await response.json();
		if (!Array.isArray(data.books) || !data.books.length) return null;
		offlineBibleData = data;
		return data;
	} catch {
		return null;
	}
}

async function offlineBooks() {
	const data = await loadOfflineBibleData();
	if (!data) return null;
	return {
		translation: data.translation,
		books: data.books.map((book) => ({
			id: book.id,
			name: book.name,
			order: book.order,
			testament: book.testament,
			chapters: book.chapters.length,
		})),
	};
}

async function offlineChapter(bookId, chapterNumber) {
	const data = await loadOfflineBibleData();
	const book = data?.books.find((item) => item.id === bookId);
	const chapter = book?.chapters.find(([number]) => number === chapterNumber);
	if (!book || !chapter) return null;
	return {
		book: { id: book.id, name: book.name, testament: book.testament, order: book.order },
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

async function offlineSearch(query) {
	const data = await loadOfflineBibleData();
	if (!data) return null;
	if (!offlineSearchCorpus) {
		offlineSearchCorpus = [];
		for (const book of data.books) {
			for (const [chapterNumber, verses] of book.chapters) {
				for (const [number, text] of verses) {
					if (!text.trim()) continue;
					const verse = {
						reference: `${book.name} ${chapterNumber}:${number}`,
						text,
						book: book.name,
						bookId: book.id,
						chapter: chapterNumber,
						verse: number,
						testament: book.testament,
					};
					offlineSearchCorpus.push({
						verse,
						reference: normalize(verse.reference),
						haystack: normalize(`${verse.reference} ${text}`),
					});
				}
			}
		}
	}
	const terms = normalize(query).split(/\s+/).filter(Boolean);
	const references = [];
	const texts = [];
	let total = 0;
	for (const entry of offlineSearchCorpus) {
		if (!terms.every((term) => entry.haystack.includes(term))) continue;
		total++;
		(terms.every((term) => entry.reference.includes(term)) ? references : texts).push(entry.verse);
	}
	return { query, total, results: [...references, ...texts].slice(0, 30) };
}

function translationLabel(info) {
	if (!info) return "BSL";
	return info.shortName || info.id?.toUpperCase() || "BSL";
}

async function loadTranslations() {
	try {
		const response = await fetch("/api/bible/translations");
		if (!response.ok) throw new Error("fail");
		const data = await response.json();
		translations = Array.isArray(data.translations) ? data.translations : [];
		if (data.default && !localStorage.getItem(TRANSLATION_KEY)) {
			currentTranslation = data.default;
		}
		// If stored translation isn't available, fall back to BSL
		const available = translations.find((t) => t.id === currentTranslation && t.available);
		if (!available) {
			const bsl = translations.find((t) => t.id === "bsl" && t.available);
			if (bsl) currentTranslation = "bsl";
		}
		renderTranslationSelect();
	} catch {
		translations = [
			{ id: "bsl", name: "Bíblia Portuguesa Mundial", shortName: "BSL", available: true },
		];
		renderTranslationSelect();
	}
}

function renderTranslationSelect() {
	if (!elements.translationSelect) return;
	elements.translationSelect.replaceChildren();
	for (const t of translations) {
		const option = document.createElement("option");
		option.value = t.id;
		option.textContent = `${t.shortName} — ${t.name}${t.available ? "" : " (indisponível)"}`;
		option.disabled = !t.available;
		option.selected = t.id === currentTranslation;
		elements.translationSelect.append(option);
	}
	updateTranslationStatus();
}

function updateTranslationStatus() {
	if (!elements.translationStatus) return;
	const t = translations.find((item) => item.id === currentTranslation);
	if (!t) {
		elements.translationStatus.textContent = "";
		return;
	}
	const parts = [t.license];
	if (t.licenseUrl) parts.push("licença");
	elements.translationStatus.textContent = `${t.name} (${t.shortName}) · ${t.license}${t.available ? "" : " · arquivo não encontrado no servidor, usando BSL"}`;
}

async function changeTranslation(id) {
	if (!id || id === currentTranslation) return;
	const target = translations.find((t) => t.id === id);
	if (target && !target.available) {
		setMessage("Essa tradução ainda não está disponível neste servidor.");
		renderTranslationSelect();
		return;
	}
	currentTranslation = id;
	offlineBibleData = null;
	offlineSearchCorpus = null;
	try {
		localStorage.setItem(TRANSLATION_KEY, id);
	} catch {}
	updateTranslationStatus();
	void prepareOffline();
	// reload data that depends on translation
	await loadVerse();
	void loadDevotional();
	const prevBookId = currentBook?.id;
	const prevChapter = currentChapter;
	await loadBooks(prevBookId, prevChapter);
}

async function loadVerse() {
	try {
		const response = await fetch(apiUrl("/api/verse"));
		if (!response.ok) throw new Error("Não foi possível carregar.");
		const data = await response.json();
		currentVerse = data.verse;
		elements.date.textContent = data.date;
		elements.verseText.textContent = data.verse.text;
		elements.verseReference.textContent = `${data.verse.reference} · ${translationLabel(data.translation)}`;
		elements.versePosition.textContent =
			data.verse.testament === "novo" ? "Novo Testamento" : "Antigo Testamento";
		elements.todayReference.textContent = `${data.verse.book} ${data.verse.chapter}`;
		elements.openDailyChapter.hidden = false;
		elements.share.hidden = false;
		elements.openVerse.hidden = false;
		elements.annotateVerse.hidden = false;
		elements.listen.hidden = false;
		renderWeek(data.history);
	} catch {
		elements.date.textContent = "Hoje";
		elements.verseText.textContent =
			"Não foi possível carregar o versículo. Verifique sua conexão.";
		elements.verseReference.textContent = "";
		elements.versePosition.textContent = "";
		elements.todayReference.textContent = "";
		elements.openDailyChapter.hidden = true;
		elements.week.hidden = true;
	}
}

function fillBookSelect() {
	const groups = {
		antigo: document.createElement("optgroup"),
		novo: document.createElement("optgroup"),
	};
	groups.antigo.label = "Antigo Testamento";
	groups.novo.label = "Novo Testamento";

	for (const book of books) {
		const option = document.createElement("option");
		option.value = book.id;
		option.textContent = book.name;
		groups[book.testament].append(option);
	}

	elements.book.replaceChildren(groups.antigo, groups.novo);
}

function fillChapterSelect() {
	if (!currentBook) return;
	elements.chapter.replaceChildren();
	for (let number = 1; number <= currentBook.chapters; number++) {
		const option = document.createElement("option");
		option.value = String(number);
		option.textContent = String(number);
		elements.chapter.append(option);
	}
	elements.chapter.value = String(currentChapter);
}

const MARKER_COLORS = [
	{ id: "yellow", name: "Amarelo", bg: "#fef3c7", border: "#f59e0b" },
	{ id: "green", name: "Verde", bg: "#dcfce7", border: "#22c55e" },
	{ id: "blue", name: "Azul", bg: "#dbeafe", border: "#3b82f6" },
	{ id: "pink", name: "Rosa", bg: "#fce7f3", border: "#ec4899" },
];

function noteKey(bookId, chapter, number) {
	return `${bookId}:${chapter}:${number}`;
}

function markerKey(bookId, chapter, number) {
	return `${bookId}:${chapter}:${number}`;
}

function getMarker(bookId, chapter, number) {
	const key = markerKey(bookId, chapter, number);
	return markers.find((m) => m.key === key);
}

function toggleMarker(bookId, chapter, number) {
	const key = markerKey(bookId, chapter, number);
	const existingIndex = markers.findIndex((m) => m.key === key);
	if (existingIndex >= 0) {
		// Cycle through colors
		const currentColor = markers[existingIndex].colorId;
		const currentIndex = MARKER_COLORS.findIndex((c) => c.id === currentColor);
		const nextIndex = (currentIndex + 1) % MARKER_COLORS.length;
		if (nextIndex === 0) {
			// Remove marker if cycling back to first
			markers.splice(existingIndex, 1);
		} else {
			const nextColor = MARKER_COLORS[nextIndex];
			markers[existingIndex] = {
				...markers[existingIndex],
				colorId: nextColor.id,
				colorName: nextColor.name,
				bg: nextColor.bg,
				border: nextColor.border,
			};
		}
	} else {
		// Add new marker with first color
		const color = MARKER_COLORS[0];
		markers.push({
			key: markerKey(bookId, chapter, number),
			bookId,
			chapter,
			number,
			colorId: color.id,
			colorName: color.name,
			bg: color.bg,
			border: color.border,
		});
	}
	saveMarkers();
	renderChapter({ ...currentChapterData, verses: currentChapterData.verses });
}

function saveMarkers() {
	try {
		localStorage.setItem(MARKER_KEY, JSON.stringify(markers));
	} catch {
		setMessage("Erro ao salvar marcadores.");
	}
}

function renderChapter(data) {
	elements.chapterText.replaceChildren();

	for (const verse of data.verses) {
		if (verse.heading) {
			const heading = document.createElement("h3");
			heading.textContent = verse.heading;
			elements.chapterText.append(heading);
		}
		const paragraph = document.createElement("p");
		paragraph.id = `verse-${verse.number}`;
		const number = document.createElement("sup");
		number.textContent = String(verse.number);
		const noteButton = document.createElement("button");
		noteButton.className = "verse__note";
		noteButton.type = "button";
		noteButton.innerHTML = NOTE_ICON;
		noteButton.title = "Anotar este versículo";
		noteButton.setAttribute(
			"aria-label",
			`Anotar ${data.book.name} ${data.chapter}:${verse.number}`,
		);
		noteButton.dataset.book = data.book.id;
		noteButton.dataset.chapter = String(data.chapter);
		noteButton.dataset.verse = String(verse.number);
		noteButton.dataset.reference = `${data.book.name} ${data.chapter}:${verse.number}`;
		paragraph.append(number, document.createTextNode(verse.text), noteButton);
		if (notes.some((note) => note.key === noteKey(data.book.id, data.chapter, verse.number))) {
			noteButton.innerHTML = `${NOTE_ICON}<span class="verse__note-label">Anotado</span>`;
			noteButton.title = "Editar anotação";
		}

		// Favorite button (estrela)
		const favoriteActive = isFavorite(data.book.id, data.chapter, verse.number);
		if (favoriteActive) paragraph.classList.add("verse--favorite");
		const favoriteButton = document.createElement("button");
		favoriteButton.className = "verse__favorite";
		favoriteButton.type = "button";
		favoriteButton.innerHTML =
			'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" /></svg>';
		updateFavoriteButton(
			favoriteButton,
			favoriteActive,
			`${data.book.name} ${data.chapter}:${verse.number}`,
		);
		favoriteButton.addEventListener("click", (event) => {
			event.stopPropagation();
			toggleFavorite({
				bookId: data.book.id,
				chapter: data.chapter,
				number: verse.number,
				reference: `${data.book.name} ${data.chapter}:${verse.number}`,
				text: verse.text,
			});
		});
		paragraph.append(favoriteButton);

		// Marker button
		const marker = getMarker(data.book.id, data.chapter, verse.number);
		const markerButton = document.createElement("button");
		markerButton.className = "verse__marker";
		markerButton.type = "button";
		markerButton.title = marker ? `Marcador: ${marker.colorName}` : "Adicionar marcador";
		markerButton.setAttribute(
			"aria-label",
			marker
				? `Marcador ${marker.colorName} em ${data.book.name} ${data.chapter}:${verse.number}`
				: `Adicionar marcador em ${data.book.name} ${data.chapter}:${verse.number}`,
		);
		markerButton.dataset.book = data.book.id;
		markerButton.dataset.chapter = String(data.chapter);
		markerButton.dataset.verse = String(verse.number);
		markerButton.innerHTML =
			'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>';
		if (marker) {
			markerButton.style.color = marker.border;
			markerButton.dataset.color = marker.colorId;
		}
		markerButton.addEventListener("click", (event) => {
			event.stopPropagation();
			toggleMarker(data.book.id, data.chapter, verse.number);
		});
		paragraph.append(markerButton);
		elements.chapterText.append(paragraph);
	}

	if (chapterSpeech.state !== "idle") highlightSpeakingVerse(false);
	else elements.chapterText.scrollTop = 0;
	updateUrl();
}

async function loadChapter(bookId, chapterNumber, { remember = true } = {}) {
	const book = books.find((item) => item.id === bookId);
	if (!book) return;
	stopChapterSpeech();

	currentBook = book;
	currentChapter = Math.min(Math.max(chapterNumber, 1), book.chapters);
	elements.book.value = book.id;
	fillChapterSelect();
	elements.chapterText.textContent = "Carregando…";

	try {
		const response = await fetch(
			apiUrl(`/api/bible/chapter?book=${encodeURIComponent(book.id)}&chapter=${currentChapter}`),
		);
		if (!response.ok) throw new Error("Capítulo não encontrado.");
		const data = await response.json();
		currentChapterData = data;
		renderChapter(data);
		if (remember) saveLastReading(book, currentChapter);
		studiesLoadedFor = null;
		if (activeTab === "estudos") void loadStudies(book.id, currentChapter);
	} catch {
		const local = await offlineChapter(book.id, currentChapter);
		if (local) {
			currentChapterData = local;
			renderChapter(local);
			if (remember) saveLastReading(book, currentChapter);
			studiesLoadedFor = null;
			return;
		}
		elements.chapterText.textContent =
			"Não foi possível carregar este capítulo. Sem conexão, baixe a Bíblia para uso offline em Ajustes.";
	}
}

function goToChapter(delta) {
	const index = books.findIndex((item) => item.id === currentBook?.id);
	if (index < 0) return;

	let target = currentChapter + delta;
	if (target < 1) {
		const previous = books[index - 1];
		if (previous) void loadChapter(previous.id, previous.chapters);
		return;
	}
	if (target > currentBook.chapters) {
		const next = books[index + 1];
		if (next) void loadChapter(next.id, 1);
		return;
	}
	void loadChapter(currentBook.id, target);
}

async function loadBooks(preferredBookId, preferredChapter) {
	let data;
	try {
		const response = await fetch(apiUrl("/api/bible/books"));
		if (!response.ok) throw new Error("Livros indisponíveis.");
		data = await response.json();
	} catch {
		data = await offlineBooks();
		if (!data) throw new Error("Livros indisponíveis offline.");
	}
	books = data.books;
	elements.translation.textContent = `${data.translation.shortName} · ${data.translation.license}`;

	fillBookSelect();

	const params = new URLSearchParams(location.search);
	const requestedBookId = preferredBookId || params.get("book");
	const requestedChapter = preferredChapter ?? Number(params.get("chapter"));
	const requestedVerse = Number(params.get("verse"));
	const requestedBook = books.find((item) => item.id === requestedBookId);
	// Sem livro pedido (abertura normal/PWA), reabre onde a leitura parou.
	const restoredBook =
		!requestedBook && lastReading ? books.find((item) => item.id === lastReading.bookId) : null;
	const initialBook = requestedBook ?? restoredBook ?? books[0];
	const initialChapter =
		Number.isInteger(requestedChapter) && requestedChapter > 0
			? requestedChapter
			: restoredBook
				? lastReading.chapter
				: 1;
	// Abertura automática não cria "continue lendo" do nada; link explícito
	// (?book=) e troca de tradução atualizam a memória de leitura.
	await loadChapter(initialBook.id, initialChapter, {
		remember: Boolean(preferredBookId || params.has("book")),
	});
	renderContinueReading();
	// Com os livros carregados, favoritos antigos ganham o nome do livro.
	renderFavorites();

	if (!preferredBookId) {
		const validTabs = ["hoje", "biblia", "estudos", "notas", "ajustes"];
		const requestedTab = params.get("tab");
		const initialTab =
			requestedTab && validTabs.includes(requestedTab)
				? requestedTab
				: params.has("book")
					? "biblia"
					: "hoje";
		showTab(initialTab, false);
		if (Number.isInteger(requestedVerse) && requestedVerse > 0) {
			markVerse({ number: requestedVerse });
		}
	} else {
		// keep current tab on translation change; refresh studies if visible
		if (activeTab === "estudos" && currentBook) void loadStudies(currentBook.id, currentChapter);
	}
}

function emptyMessage(container, text) {
	const message = document.createElement("p");
	message.className = "studies__empty";
	message.textContent = text;
	container.replaceChildren(message);
}

async function loadStudies(bookId, chapter) {
	const key = `${bookId}:${chapter}`;
	if (studiesLoadedFor === key) return;
	studiesLoadedFor = key;

	const book = books.find((item) => item.id === bookId);
	elements.studiesContext.textContent = book ? `${book.name} ${chapter}` : `Capítulo ${chapter}`;
	const request = ++studiesRequest;
	elements.studiesList.textContent = "Carregando…";

	try {
		const response = await fetch(
			apiUrl(`/api/studies?book=${encodeURIComponent(bookId)}&chapter=${chapter}`),
		);
		if (!response.ok) throw new Error("Falha ao carregar.");
		const data = await response.json();
		if (request !== studiesRequest) return;

		const credit = data.credit;
		if (credit) {
			elements.studiesCredit.replaceChildren(
				document.createTextNode(`Fonte: `),
				Object.assign(document.createElement("a"), {
					href: credit.url,
					target: "_blank",
					rel: "noopener noreferrer",
					textContent: credit.name,
				}),
				document.createTextNode(` · ${credit.license}. `),
				Object.assign(document.createElement("a"), {
					href: credit.licenseUrl,
					target: "_blank",
					rel: "noopener noreferrer",
					textContent: "Ver licença",
				}),
			);
		}

		if (!data.studies.length) {
			emptyMessage(elements.studiesList, "Nenhum estudo público encontrado para este capítulo.");
			return;
		}

		const cards = data.studies.map((study) => {
			const link = document.createElement("a");
			link.className = "study";
			link.href = study.url;
			link.target = "_blank";
			link.rel = "noopener noreferrer";

			const title = document.createElement("p");
			title.className = "study__title";
			title.textContent = study.title;

			const verse = document.createElement("p");
			verse.className = "study__verse";
			verse.textContent = study.verse;

			const excerpt = document.createElement("p");
			excerpt.className = "study__excerpt";
			excerpt.textContent = study.excerpt;

			link.append(title, verse, excerpt);
			return link;
		});
		elements.studiesList.replaceChildren(...cards);
	} catch {
		if (request === studiesRequest) {
			studiesLoadedFor = null;
			emptyMessage(elements.studiesList, "Não foi possível carregar os estudos agora.");
		}
	}
}

function loadNotes() {
	try {
		const stored = JSON.parse(localStorage.getItem(NOTES_KEY) ?? "[]");
		notes = Array.isArray(stored)
			? stored.filter(
					(note) =>
						note &&
						typeof note.key === "string" &&
						typeof note.reference === "string" &&
						typeof note.text === "string" &&
						typeof note.bookId === "string" &&
						Number.isInteger(note.chapter) &&
						Number.isInteger(note.number),
				)
			: [];
	} catch {
		notes = [];
	}
}

function favoriteKey(bookId, chapter, number) {
	return `${bookId}:${chapter}:${number}`;
}

/**
 * Favoritos já existiam só como armazenamento, sem formato fechado.
 * Aceita o formato atual e variantes antigas prováveis (objeto com
 * `verse` em vez de `number`, ou string "PSA:23:1") sem perder dados.
 */
function normalizeFavorite(entry) {
	let bookId = "";
	let chapter = 0;
	let number = 0;
	let reference = "";
	let text = "";
	let translation = "";
	let createdAt = "";

	if (typeof entry === "string") {
		const match = entry.trim().match(/^([A-Za-z0-9]+)[:\s](\d+)[:](\d+)$/);
		if (!match) return null;
		bookId = match[1].toUpperCase();
		chapter = Number(match[2]);
		number = Number(match[3]);
	} else if (entry && typeof entry === "object") {
		bookId = String(entry.bookId ?? entry.book_id ?? "")
			.trim()
			.toUpperCase();
		chapter = Number(entry.chapter);
		number = Number(entry.number ?? entry.verse);
		reference = typeof entry.reference === "string" ? entry.reference : "";
		text = typeof entry.text === "string" ? entry.text : "";
		translation = typeof entry.translation === "string" ? entry.translation : "";
		createdAt =
			typeof entry.createdAt === "string"
				? entry.createdAt
				: typeof entry.updatedAt === "string"
					? entry.updatedAt
					: "";
		if (!bookId && typeof entry.key === "string") {
			const match = entry.key.match(/^([A-Za-z0-9]+):(\d+):(\d+)$/);
			if (match) {
				bookId = match[1].toUpperCase();
				chapter = Number(match[2]);
				number = Number(match[3]);
			}
		}
	} else {
		return null;
	}

	if (!bookId || !Number.isInteger(chapter) || chapter < 1) return null;
	if (!Number.isInteger(number) || number < 1) return null;
	return {
		key: favoriteKey(bookId, chapter, number),
		bookId,
		chapter,
		number,
		reference: reference || `${bookName(bookId)} ${chapter}:${number}`,
		text,
		translation,
		createdAt,
	};
}

function normalizeFavorites(stored) {
	if (!Array.isArray(stored)) return [];
	const byKey = new Map();
	for (const entry of stored) {
		const favorite = normalizeFavorite(entry);
		if (!favorite) continue;
		const existing = byKey.get(favorite.key);
		// Em duplicidade, fica o registro mais completo.
		if (!existing || (!existing.text && favorite.text)) byKey.set(favorite.key, favorite);
	}
	return [...byKey.values()];
}

function loadFavorites() {
	try {
		favorites = normalizeFavorites(JSON.parse(localStorage.getItem(FAVORITE_KEY) ?? "[]"));
	} catch {
		favorites = [];
	}
}

function persistFavorites() {
	try {
		localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites));
		return true;
	} catch {
		setMessage("Não foi possível salvar os favoritos neste aparelho.");
		return false;
	}
}

function isFavorite(bookId, chapter, number) {
	const key = favoriteKey(bookId, chapter, number);
	return favorites.some((favorite) => favorite.key === key);
}

function updateFavoriteButton(button, active, reference) {
	button.classList.toggle("verse__favorite--active", active);
	button.setAttribute("aria-pressed", String(active));
	button.title = active ? "Remover dos favoritos" : "Favoritar este versículo";
	button.setAttribute(
		"aria-label",
		active ? `Remover ${reference} dos favoritos` : `Favoritar ${reference}`,
	);
}

function refreshReaderFavorite(bookId, chapter, number) {
	if (currentBook?.id !== bookId || currentChapter !== chapter) return;
	const paragraph = document.getElementById(`verse-${number}`);
	if (!paragraph) return;
	const active = isFavorite(bookId, chapter, number);
	paragraph.classList.toggle("verse--favorite", active);
	const button = paragraph.querySelector(".verse__favorite");
	if (button) {
		const reference = `${currentBook.name} ${chapter}:${number}`;
		updateFavoriteButton(button, active, reference);
	}
}

function toggleFavorite({ bookId, chapter, number, reference, text }) {
	const key = favoriteKey(bookId, chapter, number);
	const existingIndex = favorites.findIndex((favorite) => favorite.key === key);
	const removing = existingIndex >= 0;
	if (removing) {
		favorites.splice(existingIndex, 1);
	} else {
		favorites.push({
			key,
			bookId,
			chapter,
			number,
			reference,
			text: text ?? "",
			translation: currentTranslation,
			createdAt: new Date().toISOString(),
		});
	}
	if (!persistFavorites()) {
		// Desfaz a mudança em memória se o aparelho recusou salvar.
		if (removing) loadFavorites();
		else favorites = favorites.filter((favorite) => favorite.key !== key);
		return;
	}
	refreshReaderFavorite(bookId, chapter, number);
	renderFavorites();
	setMessage(removing ? "Removido dos favoritos." : "Versículo favoritado ★");
}

function renderFavorites() {
	if (!elements.favoritesList) return;
	elements.favoritesCount.textContent = favorites.length
		? `${favorites.length} ${favorites.length === 1 ? "favorito" : "favoritos"}`
		: "";

	if (!favorites.length) {
		emptyMessage(
			elements.favoritesList,
			"Você ainda não tem versículos favoritos. Toque na estrela ao lado de um versículo no leitor.",
		);
		return;
	}

	const visible = [...favorites].sort((left, right) =>
		(right.createdAt || "").localeCompare(left.createdAt || ""),
	);
	const cards = visible.map((favorite) => {
		const card = document.createElement("article");
		card.className = "note favorite";

		const reference = document.createElement("p");
		reference.className = "note__reference";
		// Favorito antigo pode ter guardado o código do livro (ex.: "JHN 3:16").
		const displayReference =
			bookName(favorite.bookId) === favorite.bookId
				? favorite.reference
				: favorite.reference.replace(
						new RegExp(`^${favorite.bookId}\\b`),
						bookName(favorite.bookId),
					);
		reference.textContent = `★ ${displayReference}`;

		const text = document.createElement("p");
		text.className = "note__text";
		text.textContent = favorite.text
			? favorite.text.length > 220
				? `${favorite.text.slice(0, 219)}…`
				: favorite.text
			: "Toque em Abrir versículo para ler no capítulo.";

		const actions = document.createElement("div");
		actions.className = "actions";

		const open = document.createElement("button");
		open.className = "button button--ghost";
		open.type = "button";
		open.textContent = "Abrir versículo";
		open.addEventListener("click", () => {
			void openChapter(favorite.bookId, favorite.chapter, favorite.number);
		});

		const remove = document.createElement("button");
		remove.className = "button button--ghost";
		remove.type = "button";
		remove.textContent = "Remover";
		remove.setAttribute("aria-label", `Remover ${favorite.reference} dos favoritos`);
		remove.addEventListener("click", () => toggleFavorite(favorite));

		actions.append(open, remove);
		card.append(reference, text, actions);
		return card;
	});

	elements.favoritesList.replaceChildren(...cards);
}

function normalizeLastReading(entry) {
	if (!entry || typeof entry !== "object") return null;
	const bookId = String(entry.bookId ?? "")
		.trim()
		.toUpperCase();
	const chapter = Number(entry.chapter);
	if (!bookId || !Number.isInteger(chapter) || chapter < 1) return null;
	return {
		bookId,
		chapter,
		bookName: typeof entry.bookName === "string" ? entry.bookName : "",
		translation: typeof entry.translation === "string" ? entry.translation : "",
		updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : "",
	};
}

function loadLastReading() {
	try {
		lastReading = normalizeLastReading(
			JSON.parse(localStorage.getItem(LAST_READING_KEY) ?? "null"),
		);
	} catch {
		lastReading = null;
	}
}

function saveLastReading(book, chapter) {
	lastReading = {
		bookId: book.id,
		chapter,
		bookName: book.name,
		translation: currentTranslation,
		updatedAt: new Date().toISOString(),
	};
	try {
		localStorage.setItem(LAST_READING_KEY, JSON.stringify(lastReading));
	} catch {
		// Lembrar a leitura é um extra: se não salvar, o app segue normal.
	}
	renderContinueReading();
}

function renderContinueReading() {
	if (!elements.continueReading) return;
	if (!lastReading) {
		elements.continueReading.hidden = true;
		return;
	}
	const name = bookName(lastReading.bookId);
	const displayName =
		name === lastReading.bookId && lastReading.bookName ? lastReading.bookName : name;
	elements.continueReadingTitle.textContent = `${displayName} ${lastReading.chapter}`;
	const translation = translations.find((item) => item.id === lastReading.translation);
	const label = translation ? translationLabel(translation) : lastReading.translation.toUpperCase();
	elements.continueReadingMeta.textContent = label
		? `Você parou neste capítulo · ${label}`
		: "Você parou neste capítulo.";
	elements.continueReading.hidden = false;
}

async function openContinueReading() {
	if (!lastReading) return;
	if (
		lastReading.translation &&
		lastReading.translation !== currentTranslation &&
		translations.some((item) => item.id === lastReading.translation && item.available)
	) {
		await changeTranslation(lastReading.translation);
	}
	await openChapter(lastReading.bookId, lastReading.chapter);
}

function loadMarkers() {
	try {
		const stored = JSON.parse(localStorage.getItem(MARKER_KEY) ?? "[]");
		markers = Array.isArray(stored) ? stored : [];
	} catch {
		markers = [];
	}
}

function persistNotes() {
	try {
		localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
		return true;
	} catch {
		setMessage("Não foi possível salvar no aparelho.");
		return false;
	}
}

function openEditor(context) {
	if (document.querySelector('[data-panel="notas"]').hidden) showTab("notas");
	editingContext = context;
	const existing = notes.find((note) => note.key === context.key);
	elements.noteReference.textContent = context.reference;
	elements.noteText.value = existing?.text ?? "";
	elements.deleteNote.hidden = !existing;
	elements.noteEditor.hidden = false;
	elements.noteEditor.scrollIntoView({ behavior: "smooth", block: "center" });
	elements.noteText.focus();
}

function closeEditor() {
	editingContext = null;
	elements.noteEditor.hidden = true;
	elements.noteText.value = "";
}

function saveCurrentNote() {
	if (!editingContext) return;
	const text = elements.noteText.value.trim();
	if (!text) {
		setMessage("Escreva algo antes de salvar.");
		return;
	}

	const note = {
		key: editingContext.key,
		bookId: editingContext.bookId,
		chapter: editingContext.chapter,
		number: editingContext.number,
		reference: editingContext.reference,
		text,
		updatedAt: new Date().toISOString(),
	};
	const index = notes.findIndex((item) => item.key === note.key);
	if (index >= 0) notes[index] = note;
	else notes.push(note);

	if (persistNotes()) {
		closeEditor();
		renderNotes();
		markVerse(note);
		setMessage("Anotação salva neste aparelho.");
	}
}

function deleteCurrentNote() {
	if (!editingContext) return;
	notes = notes.filter((note) => note.key !== editingContext.key);
	if (persistNotes()) {
		closeEditor();
		renderNotes();
		setMessage("Anotação excluída.");
	}
}

function renderNotes() {
	const filter = normalize(elements.noteSearch.value.trim());
	const visible = notes
		.filter(
			(note) =>
				!filter ||
				normalize(note.reference).includes(filter) ||
				normalize(note.text).includes(filter),
		)
		.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));

	elements.notesCount.textContent = notes.length
		? `${notes.length} ${notes.length === 1 ? "nota" : "notas"}`
		: "";

	if (!visible.length) {
		emptyMessage(
			elements.notesList,
			notes.length ? "Nenhuma anotação corresponde à busca." : "Você ainda não tem anotações.",
		);
		return;
	}

	const cards = visible.map((note) => {
		const card = document.createElement("article");
		card.className = "note";

		const reference = document.createElement("p");
		reference.className = "note__reference";
		reference.textContent = note.reference;

		const text = document.createElement("p");
		text.className = "note__text";
		text.textContent = note.text.length > 220 ? `${note.text.slice(0, 219)}…` : note.text;

		const date = document.createElement("p");
		date.className = "note__date";
		const when = new Date(note.updatedAt);
		date.textContent = Number.isNaN(when.getTime())
			? ""
			: when.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

		const actions = document.createElement("div");
		actions.className = "actions";

		const open = document.createElement("button");
		open.className = "button button--ghost";
		open.type = "button";
		open.textContent = "Abrir versículo";
		open.addEventListener("click", () => {
			void openNote(note);
		});

		const edit = document.createElement("button");
		edit.className = "button button--ghost";
		edit.type = "button";
		edit.textContent = "Editar";
		edit.addEventListener("click", () => openEditor(note));

		actions.append(open, edit);
		card.append(reference, text, date, actions);
		return card;
	});

	elements.notesList.replaceChildren(...cards);
}

function markVerse(note) {
	if (document.querySelector('[data-panel="biblia"]').hidden) return;
	const target = document.getElementById(`verse-${note.number}`);
	if (!target) return;
	target.classList.add("verse--marked");
	target.scrollIntoView({ behavior: "smooth", block: "center" });
	window.setTimeout(() => target.classList.remove("verse--marked"), 3000);
}

async function openChapter(bookId, chapter, verseNumber) {
	showTab("biblia");
	await loadChapter(bookId, chapter);
	if (verseNumber) markVerse({ number: verseNumber });
}

async function openNote(note) {
	await openChapter(note.bookId, note.chapter, note.number);
}

async function refreshSubscriptionState() {
	if (!registration) return;
	const subscription = await registration.pushManager.getSubscription();
	updateStatus(Boolean(subscription));
}

async function enableNotifications() {
	if (!registration || !("PushManager" in window)) {
		setMessage("Este navegador não suporta notificações push.");
		return;
	}

	try {
		const permission = await Notification.requestPermission();
		if (permission !== "granted") {
			setMessage("Permissão negada. Ative nas configurações do app.");
			return;
		}

		const response = await fetch("/api/vapid");
		const { publicKey } = await response.json();

		let subscription = await registration.pushManager.getSubscription();
		if (!subscription) {
			subscription = await registration.pushManager.subscribe({
				userVisibleOnly: true,
				applicationServerKey: urlBase64ToUint8Array(publicKey),
			});
		}

		const save = await fetch("/api/subscribe", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(subscription.toJSON()),
		});
		if (!save.ok) throw new Error("Falha ao salvar a inscrição.");

		updateStatus(true);
		setMessage("Pronto! Amanhã às 8h você recebe o primeiro versículo.");
	} catch (error) {
		setMessage(`Não foi possível ativar: ${error.message}`);
	}
}

async function disableNotifications() {
	if (!registration) return;
	const subscription = await registration.pushManager.getSubscription();
	if (!subscription) return;

	try {
		await fetch("/api/unsubscribe", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ endpoint: subscription.endpoint }),
		});
		await subscription.unsubscribe();
		updateStatus(false);
		setMessage("Notificações desativadas.");
	} catch (error) {
		setMessage(`Não foi possível desativar: ${error.message}`);
	}
}

function setListenState(state) {
	speaking = state !== "idle";
	const label = document.querySelector("#listen-label");
	label.textContent = state === "loading" ? "Gerando…" : state === "playing" ? "Parar" : "Ouvir";
}

function resetListenButton() {
	setListenState("idle");
}

function stopSpeech() {
	stopChapterSpeech();
	stopDailySpeech();
}

function stopDailySpeech() {
	speechToken++;
	if ("speechSynthesis" in window) speechSynthesis.cancel();
	if (audioPlayer) {
		audioPlayer.pause();
		audioPlayer.src = "";
		audioPlayer = null;
	}
	resetListenButton();
}

function preferredLocalVoice() {
	const voices = portugueseVoices();
	return (
		voices.find((item) => item.voiceURI === voicePrefs.localVoice) ??
		voices.find((item) => item.lang.toLowerCase().startsWith("pt-br")) ??
		voices[0] ??
		null
	);
}

/**
 * Versículos longos são cortados por alguns sintetizadores do Android;
 * quebrar em frases curtas mantém cada utterance pequena e o destaque
 * continua no mesmo versículo até ele terminar.
 */
function speechChunks(text) {
	const sentences = text.match(/[^.!?;:]+[.!?;:]*/g) ?? [text];
	const chunks = [];
	for (const sentence of sentences) {
		let rest = sentence.trim();
		while (rest.length > 180) {
			const cut = rest.lastIndexOf(" ", 180);
			const at = cut > 60 ? cut : 180;
			chunks.push(rest.slice(0, at).trim());
			rest = rest.slice(at).trim();
		}
		if (rest) chunks.push(rest);
	}
	return chunks.filter(Boolean);
}

function updateChapterAudioUi() {
	const { state, index, verses, reference } = chapterSpeech;
	const active = state !== "idle";
	elements.chapterListenLabel.textContent = active ? "Ouvir do início" : "Ouvir capítulo";
	elements.chapterListen.setAttribute("aria-pressed", String(active));
	elements.chapterPause.hidden = !active;
	elements.chapterPause.textContent = state === "paused" ? "Continuar" : "Pausar";
	elements.chapterStop.hidden = !active;
	if (!active) {
		elements.chapterAudioStatus.textContent = "Voz do aparelho, versículo a versículo.";
		return;
	}
	const verse = verses[index];
	elements.chapterAudioStatus.textContent = verse
		? `${state === "paused" ? "Pausado" : "Ouvindo"} ${reference}:${verse.number} · versículo ${index + 1} de ${verses.length}`
		: reference;
}

function highlightSpeakingVerse(scroll = true) {
	for (const item of elements.chapterText.querySelectorAll(".verse--speaking")) {
		item.classList.remove("verse--speaking");
	}
	const verse = chapterSpeech.verses[chapterSpeech.index];
	if (!verse) return;
	const target = document.getElementById(`verse-${verse.number}`);
	if (!target) return;
	target.classList.add("verse--speaking");
	if (scroll) {
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
	}
}

function clearSpeakingHighlight() {
	for (const item of elements.chapterText.querySelectorAll(".verse--speaking")) {
		item.classList.remove("verse--speaking");
	}
}

function stopChapterSpeech() {
	if (chapterSpeech.state === "idle") return;
	chapterSpeech.token++;
	chapterSpeech.state = "idle";
	chapterSpeech.index = 0;
	chapterSpeech.verses = [];
	if ("speechSynthesis" in window) speechSynthesis.cancel();
	clearSpeakingHighlight();
	updateChapterAudioUi();
}

function speakChapterVerse(token) {
	if (token !== chapterSpeech.token || chapterSpeech.state !== "playing") return;
	const verse = chapterSpeech.verses[chapterSpeech.index];
	if (!verse) {
		stopChapterSpeech();
		elements.chapterAudioStatus.textContent = "Leitura do capítulo concluída.";
		return;
	}
	highlightSpeakingVerse();
	updateChapterAudioUi();

	const parts = [];
	if (chapterSpeech.index === 0) parts.push(`${chapterSpeech.reference}.`);
	if (verse.heading) parts.push(verse.heading);
	parts.push(...speechChunks(verse.text));

	const speakPart = (partIndex) => {
		if (token !== chapterSpeech.token || chapterSpeech.state !== "playing") return;
		if (partIndex >= parts.length) {
			chapterSpeech.index++;
			speakChapterVerse(token);
			return;
		}
		const utterance = new SpeechSynthesisUtterance(parts[partIndex]);
		utterance.lang = "pt-BR";
		utterance.rate = chapterSpeech.rate;
		const voice = preferredLocalVoice();
		if (voice) utterance.voice = voice;
		let advanced = false;
		const advance = () => {
			if (advanced) return;
			advanced = true;
			speakPart(partIndex + 1);
		};
		utterance.onend = advance;
		utterance.onerror = (event) => {
			// Cancelamento (parar/pausar/trocar de capítulo) não é erro.
			if (event.error === "canceled" || event.error === "interrupted") return;
			advance();
		};
		speechSynthesis.speak(utterance);
	};
	speakPart(0);
}

function startChapterSpeech() {
	if (!("speechSynthesis" in window)) {
		setMessage("Este navegador não tem síntese de voz para ler o capítulo.");
		return;
	}
	if (!currentChapterData?.verses?.length) {
		setMessage("Abra um capítulo para ouvir a leitura.");
		return;
	}
	// Não mistura com o versículo do dia.
	stopDailySpeech();
	speechSynthesis.cancel();

	chapterSpeech = {
		state: "playing",
		token: chapterSpeech.token + 1,
		index: 0,
		verses: currentChapterData.verses,
		reference: `${currentChapterData.book.name} ${currentChapterData.chapter}`,
		rate: Number(elements.chapterRate.value) || voicePrefs.rate,
	};
	speakChapterVerse(chapterSpeech.token);
}

/**
 * Pausar cancela a utterance e guarda o versículo; continuar relê esse
 * versículo do início. É mais confiável no Android/Chrome do que
 * speechSynthesis.pause()/resume(), que vários aparelhos ignoram.
 */
function toggleChapterPause() {
	if (chapterSpeech.state === "playing") {
		chapterSpeech.token++;
		chapterSpeech.state = "paused";
		speechSynthesis.cancel();
		updateChapterAudioUi();
		return;
	}
	if (chapterSpeech.state === "paused") {
		chapterSpeech.state = "playing";
		chapterSpeech.token++;
		speakChapterVerse(chapterSpeech.token);
	}
}

function speakLocally() {
	if (!("speechSynthesis" in window)) {
		setMessage("Este navegador não tem síntese de voz. Use a voz online nos Ajustes.");
		return;
	}

	const token = ++speechToken;
	const utterance = new SpeechSynthesisUtterance(
		`${currentVerse.text} — ${currentVerse.reference}`,
	);
	utterance.lang = "pt-BR";
	utterance.rate = voicePrefs.rate;

	const voice = preferredLocalVoice();
	if (voice) utterance.voice = voice;

	const finish = () => {
		if (token === speechToken) resetListenButton();
	};
	utterance.onstart = () => {
		if (token === speechToken) setListenState("playing");
	};
	utterance.onend = finish;
	utterance.onerror = finish;

	setListenState("loading");
	speechSynthesis.speak(utterance);
}

function playOnlineVerse() {
	const token = ++speechToken;
	setListenState("loading");
	const dateKey = verseDateKey();
	const prepared = pregeneratedDates.has(dateKey);
	// Dias preparados usam o MP3 incluído no projeto; os demais caem na API,
	// que continua gerando somente o versículo determinístico do dia.
	const url = prepared ? `/audio/${dateKey}.mp3` : "/api/tts?voice=matilda";

	// O player é criado e tocado ainda dentro do clique: isso preserva a
	// autorização de reprodução do Chrome Android, mesmo com geração demorada.
	const player = new Audio(url);
	player.playbackRate = voicePrefs.rate;
	audioPlayer = player;
	let failed = false;

	const release = () => {
		if (audioPlayer === player) audioPlayer = null;
	};
	const finish = () => {
		release();
		if (token === speechToken) resetListenButton();
	};
	const fail = async () => {
		if (failed || token !== speechToken) return;
		failed = true;
		release();
		resetListenButton();
		if (prepared) {
			setMessage("Não foi possível reproduzir o áudio preparado. Tente a voz do celular.");
			return;
		}
		let message = "Não foi possível reproduzir o áudio online.";
		try {
			const response = await fetch(url);
			const data = await response.json();
			if (!response.ok && typeof data.error === "string") message = data.error;
		} catch {
			// Mantém a mensagem genérica se nem a consulta de erro funcionar.
		}
		if (token === speechToken) setMessage(message);
	};

	player.onplaying = () => {
		if (token === speechToken) setListenState("playing");
	};
	player.onended = finish;
	player.onerror = () => void fail();

	const started = player.play();
	if (started) {
		started.catch(() => void fail());
	}
}

/** Lê o versículo do dia com a origem escolhida nos Ajustes. */
function toggleSpeech() {
	if (!currentVerse) return;
	if (speaking) {
		stopSpeech();
		return;
	}
	if (voicePrefs.source === "online") playOnlineVerse();
	else speakLocally();
}

/** Quebra o texto em linhas que cabem na largura do card. */
function wrapCanvasText(context, text, maxWidth) {
	const lines = [];
	for (const paragraph of text.trim().split(/\n+/)) {
		let line = "";
		for (const word of paragraph.split(/\s+/).filter(Boolean)) {
			const candidate = line ? `${line} ${word}` : word;
			if (line && context.measureText(candidate).width > maxWidth) {
				lines.push(line);
				line = word;
			} else {
				line = candidate;
			}
		}
		if (line) lines.push(line);
	}
	return lines;
}

function canvasRoundRect(context, x, y, width, height, radius) {
	context.beginPath();
	if (typeof context.roundRect === "function") {
		context.roundRect(x, y, width, height, radius);
		return;
	}
	context.moveTo(x + radius, y);
	context.arcTo(x + width, y, x + width, y + height, radius);
	context.arcTo(x + width, y + height, x, y + height, radius);
	context.arcTo(x, y + height, x, y, radius);
	context.arcTo(x, y, x + width, y, radius);
	context.closePath();
}

/**
 * Gera o card do versículo em 1080×1350 (4:5): formato retrato que o
 * Instagram aceita sem corte e que o WhatsApp mostra inteiro na conversa.
 * Visual do livro devocional: creme quente, borda dourada, verde e terracota.
 */
async function createVerseCardBlob({ text, reference, eyebrow }) {
	if (document.fonts?.ready) await document.fonts.ready;
	const canvas = document.createElement("canvas");
	canvas.width = 1080;
	canvas.height = 1350;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Canvas não suportado.");

	const background = context.createLinearGradient(0, 0, 1080, 1350);
	background.addColorStop(0, "#faf3e6");
	background.addColorStop(0.62, "#f6ecd9");
	background.addColorStop(1, "#f1e5cc");
	context.fillStyle = background;
	context.fillRect(0, 0, canvas.width, canvas.height);

	// Brilhos suaves dourado/sálvia, como no fundo do app.
	for (const [x, y, radius, color] of [
		[980, 60, 420, "rgba(213, 158, 68, 0.20)"],
		[40, 1290, 460, "rgba(123, 142, 97, 0.18)"],
	]) {
		const glow = context.createRadialGradient(x, y, 0, x, y, radius);
		glow.addColorStop(0, color);
		glow.addColorStop(1, "rgba(250, 243, 230, 0)");
		context.fillStyle = glow;
		context.fillRect(0, 0, canvas.width, canvas.height);
	}

	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillStyle = "#1e4633";
	context.font = "600 54px Georgia, 'Times New Roman', serif";
	context.fillText("L U M E", 540, 92);
	context.fillStyle = "#a65230";
	context.font = "700 27px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
	context.fillText(eyebrow.toUpperCase(), 540, 148);

	// Card creme com borda dourada dupla, como as páginas do livro.
	context.save();
	context.shadowColor = "rgba(30, 70, 51, 0.28)";
	context.shadowBlur = 48;
	context.shadowOffsetY = 22;
	canvasRoundRect(context, 84, 196, 912, 976, 38);
	const card = context.createLinearGradient(84, 196, 996, 1172);
	card.addColorStop(0, "#fffaf0");
	card.addColorStop(1, "#f8eeda");
	context.fillStyle = card;
	context.fill();
	context.restore();
	canvasRoundRect(context, 84, 196, 912, 976, 38);
	context.strokeStyle = "rgba(213, 158, 68, 0.85)";
	context.lineWidth = 3;
	context.stroke();
	canvasRoundRect(context, 104, 216, 872, 936, 30);
	context.strokeStyle = "rgba(213, 158, 68, 0.35)";
	context.lineWidth = 1.5;
	context.stroke();

	context.fillStyle = "rgba(213, 158, 68, 0.28)";
	context.font = "190px Georgia, 'Times New Roman', serif";
	context.fillText("“", 902, 316);

	// Versículo: fonte diminui até o texto inteiro caber na área do card.
	const maxTextWidth = 772;
	const maxTextHeight = 620;
	let fontSize = 68;
	let lines = [];
	let lineHeight = 0;
	while (fontSize >= 34) {
		context.font = `${fontSize}px Georgia, 'Times New Roman', serif`;
		lines = wrapCanvasText(context, `“${text.trim()}”`, maxTextWidth);
		lineHeight = fontSize * 1.42;
		if (lines.length * lineHeight <= maxTextHeight) break;
		fontSize -= 2;
	}
	context.fillStyle = "#1e4633";
	const firstLineY = 646 - ((lines.length - 1) * lineHeight) / 2;
	lines.forEach((line, index) => {
		context.fillText(line, 540, firstLineY + index * lineHeight);
	});

	// Linha dourada e referência em terracota.
	const rule = context.createLinearGradient(390, 0, 690, 0);
	rule.addColorStop(0, "rgba(213, 158, 68, 0)");
	rule.addColorStop(0.5, "#d59e44");
	rule.addColorStop(1, "rgba(213, 158, 68, 0)");
	context.fillStyle = rule;
	context.fillRect(390, 1006, 300, 3);

	let referenceSize = 44;
	context.font = `600 ${referenceSize}px Georgia, 'Times New Roman', serif`;
	while (referenceSize > 30 && context.measureText(reference).width > maxTextWidth) {
		referenceSize -= 2;
		context.font = `600 ${referenceSize}px Georgia, 'Times New Roman', serif`;
	}
	context.fillStyle = "#8b3f22";
	context.fillText(reference, 540, 1078);

	context.fillStyle = "#5f7354";
	context.font = "600 28px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
	context.fillText("LUME · Bíblia Digital", 540, 1252);

	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(new Error("Não foi possível gerar a imagem."))),
			"image/png",
		);
	});
}

function downloadBlob(blob, filename) {
	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function verseCardFilename(reference) {
	const slug = reference
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
	return `lume-${slug || "versiculo"}.png`;
}

/**
 * Compartilha o card como imagem quando o aparelho aceita arquivos;
 * sem esse suporte, baixa a imagem; se nem isso der, volta ao texto.
 */
async function shareVerseCard({ text, reference, eyebrow, title, url }) {
	const shareText = `${text.trim()}\n\n— ${reference}`;
	try {
		const blob = await createVerseCardBlob({ text, reference, eyebrow });
		const filename = verseCardFilename(reference);
		let file = null;
		try {
			file = new File([blob], filename, { type: "image/png" });
		} catch {
			file = null;
		}
		if (file && navigator.canShare?.({ files: [file] })) {
			try {
				await navigator.share({ files: [file], title, text: shareText, url });
				return;
			} catch (error) {
				if (error?.name === "AbortError") return;
				// Compartilhar arquivo falhou: cai para o download abaixo.
			}
		}
		downloadBlob(blob, filename);
		setMessage("Imagem do versículo baixada!");
		return;
	} catch {
		// Sem canvas/imagem: mantém o comportamento anterior, só texto.
	}
	if (navigator.share) {
		try {
			await navigator.share({ title, text: shareText, url });
			return;
		} catch {
			return;
		}
	}
	try {
		await navigator.clipboard.writeText(`${shareText}\n${url}`);
		setMessage("Versículo copiado!");
	} catch {
		setMessage("Não foi possível copiar o versículo.");
	}
}

async function shareVerse() {
	if (!currentVerse) return;
	await shareVerseCard({
		text: currentVerse.text,
		reference: currentVerse.reference,
		eyebrow: "Versículo do dia",
		title: "LUME · Versículo do dia",
		url: `${location.origin}/?book=${currentVerse.bookId}&chapter=${currentVerse.chapter}&verse=${currentVerse.verse}`,
	});
}

function openVerseInBible() {
	if (!currentVerse) return;
	void openChapter(currentVerse.bookId, currentVerse.chapter, currentVerse.verse);
}

function annotateDailyVerse() {
	if (!currentVerse) return;
	openEditor({
		key: noteKey(currentVerse.bookId, currentVerse.chapter, currentVerse.verse),
		bookId: currentVerse.bookId,
		chapter: currentVerse.chapter,
		number: currentVerse.verse,
		reference: currentVerse.reference,
	});
}

async function init() {
	const params = new URLSearchParams(location.search);
	const urlTranslation = params.get("translation");
	if (urlTranslation) {
		currentTranslation = urlTranslation.toLowerCase();
		try {
			localStorage.setItem(TRANSLATION_KEY, currentTranslation);
		} catch {}
	}
	loadNotes();
	loadFavorites();
	loadMarkers();
	loadLastReading();
	renderNotes();
	renderFavorites();
	renderContinueReading();
	await loadTranslations();
	await Promise.all([loadVerse(), loadBooks(), loadPregeneratedAudio()]);
	loadStreak();
	registerStreak();
	loadPlanProgress();
	renderPlans();
	void loadPlans();
	void loadStories();
	loadDevotionalState();
	void loadDevotional();
	loadReadingPrefs();
	loadVoicePrefs();
	applyVoicePrefs();
	loadTheme();
	loadGoal();
	loadStats();
	fillLocalVoices();
	if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = fillLocalVoices;

	if ("serviceWorker" in navigator) {
		registration = await navigator.serviceWorker.register("/sw.js");
		await navigator.serviceWorker.ready;
		await refreshSubscriptionState();
		// Primeiro uso online já deixa o app pronto para offline.
		void prepareOffline();
	} else {
		updateStatus(false);
		setMessage("Este navegador não suporta service workers.");
		void updateOfflineStatus();
	}
	window.addEventListener("online", () => void prepareOffline());
	window.addEventListener("offline", () => void updateOfflineStatus());
	elements.offlineDownload?.addEventListener("click", () => void prepareOffline({ force: true }));

	elements.enable.addEventListener("click", enableNotifications);
	elements.disable.addEventListener("click", disableNotifications);
	elements.share.addEventListener("click", shareVerse);
	elements.listen.addEventListener("click", toggleSpeech);
	elements.chapterListen?.addEventListener("click", startChapterSpeech);
	elements.chapterPause?.addEventListener("click", toggleChapterPause);
	elements.chapterStop?.addEventListener("click", stopChapterSpeech);
	elements.chapterRate?.addEventListener("change", () => {
		chapterSpeech.rate = Number(elements.chapterRate.value) || chapterSpeech.rate;
		// Nova velocidade vale já no versículo atual.
		if (chapterSpeech.state === "playing") {
			chapterSpeech.token++;
			speechSynthesis.cancel();
			speakChapterVerse(chapterSpeech.token);
		}
	});
	window.addEventListener("pagehide", stopChapterSpeech);
	elements.voiceSource.addEventListener("change", () => {
		stopSpeech();
		voicePrefs.source = elements.voiceSource.value;
		applyVoicePrefs();
		saveVoicePrefs();
	});
	elements.localVoice.addEventListener("change", () => {
		stopSpeech();
		voicePrefs.localVoice = elements.localVoice.value;
		saveVoicePrefs();
	});
	elements.onlineVoice.addEventListener("change", () => {
		stopSpeech();
		voicePrefs.onlineVoice = elements.onlineVoice.value;
		updateVoiceStatus();
		saveVoicePrefs();
	});
	elements.speechRate.addEventListener("input", () => {
		voicePrefs.rate = Number(elements.speechRate.value);
		elements.rateValue.textContent = `${voicePrefs.rate.toLocaleString("pt-BR", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		})}×`;
		saveVoicePrefs();
	});
	elements.openVerse.addEventListener("click", openVerseInBible);
	elements.openDailyChapter.addEventListener("click", openVerseInBible);
	elements.annotateVerse.addEventListener("click", annotateDailyVerse);
	elements.exportData?.addEventListener("click", exportBackup);
	elements.importData?.addEventListener("click", () => elements.importFile?.click());
	elements.importFile?.addEventListener("change", (event) => {
		if (event.target.files?.[0]) importBackup(event.target.files[0]);
	});
	elements.goalEnable?.addEventListener("change", toggleGoal);
	elements.goalChapters?.addEventListener("change", toggleGoal);
	elements.focusModeBtn?.addEventListener("click", toggleFocusMode);
	elements.studiesOpenBible.addEventListener("click", () => showTab("biblia"));
	elements.continueReadingOpen?.addEventListener("click", () => void openContinueReading());
	elements.todayPlanOpen.addEventListener("click", () => {
		if (todayPlanContext) void openPlanDay(todayPlanContext.plan, todayPlanContext.index);
	});
	elements.todayDevotionalOpen.addEventListener("click", () => {
		showTab("estudos");
		const next = devotionalNextDay();
		if (next !== null) openDevotionalDay(next);
		else closeDevotionalDay();
	});
	elements.storyClose.addEventListener("click", closeStory);
	elements.storyDialogOpen.addEventListener("click", readActiveStory);
	elements.storyDialog.addEventListener("click", (event) => {
		if (event.target === elements.storyDialog) closeStory();
	});
	for (const button of elements.fontSize.querySelectorAll("button")) {
		button.addEventListener("click", () => {
			const value = Number(button.dataset.size);
			if (![0.9, 1, 1.15, 1.3].includes(value)) return;
			readingScale = value;
			applyReadingScale();
			try {
				localStorage.setItem(READING_KEY, String(value));
			} catch {
				// Preferência visual: se não salvar, continua valendo nesta sessão.
			}
		});
	}
	elements.bibleSearch.addEventListener("submit", (event) => {
		event.preventDefault();
		if (searchTimer) window.clearTimeout(searchTimer);
		void runSearch();
	});
	elements.translationSelect?.addEventListener("change", (event) => {
		void changeTranslation(event.target.value);
	});

	elements.bibleQuery.addEventListener("input", () => {
		if (searchTimer) window.clearTimeout(searchTimer);
		searchTimer = window.setTimeout(() => void runSearch(), 350);
	});
	for (const tab of document.querySelectorAll("[data-tab]")) {
		tab.addEventListener("click", () => showTab(tab.dataset.tab));
	}
	elements.book.addEventListener("change", () => {
		void loadChapter(elements.book.value, 1);
	});
	elements.chapter.addEventListener("change", () => {
		void loadChapter(elements.book.value, Number(elements.chapter.value));
	});
	elements.prevChapter.addEventListener("click", () => goToChapter(-1));
	elements.nextChapter.addEventListener("click", () => goToChapter(1));

	elements.chapterText.addEventListener("click", (event) => {
		if (!(event.target instanceof Element)) return;
		const button = event.target.closest("button.verse__note[data-verse]");
		if (!button || !button.dataset.book || !button.dataset.reference) return;
		openEditor({
			key: noteKey(
				button.dataset.book,
				Number(button.dataset.chapter),
				Number(button.dataset.verse),
			),
			bookId: button.dataset.book,
			chapter: Number(button.dataset.chapter),
			number: Number(button.dataset.verse),
			reference: button.dataset.reference,
		});
	});

	elements.saveNote.addEventListener("click", saveCurrentNote);
	elements.cancelNote.addEventListener("click", closeEditor);
	elements.deleteNote.addEventListener("click", deleteCurrentNote);
	elements.noteSearch.addEventListener("input", renderNotes);

	window.addEventListener("beforeinstallprompt", (event) => {
		event.preventDefault();
		installPrompt = event;
		elements.install.hidden = false;
	});

	elements.install.addEventListener("click", async () => {
		if (!installPrompt) return;
		installPrompt.prompt();
		await installPrompt.userChoice;
		installPrompt = null;
		elements.install.hidden = true;
	});

	if (elements.themeToggle) {
		elements.themeToggle.addEventListener("click", toggleTheme);
	}
}

init().catch((error) => console.error("Falha ao iniciar o app:", error));

// LUME
