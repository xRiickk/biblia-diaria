/**
 * LUME offline.
 *
 * Estratégia:
 * - App shell (HTML/JS/CSS): network-first — online sempre pega a versão
 *   nova após um deploy; offline usa a última versão guardada.
 * - Bíblia completa (/api/bible/offline, ~1,3 MB comprimido): cache-first,
 *   baixada uma vez e guardada no aparelho.
 * - Demais dados (versículo, devocional, histórias, livros, capítulos,
 *   busca, estudos): network-first com fallback para a última resposta.
 * - Ícones/marca/áudio: cache-first (mudam raramente).
 * - Push/notificações: comportamento anterior, intacto.
 *
 * Ao mudar o formato dos dados guardados, suba CACHE_VERSION: os caches
 * antigos são apagados na ativação.
 */
const CACHE_VERSION = "v1";
const SHELL_CACHE = `lume-shell-${CACHE_VERSION}`;
const DATA_CACHE = `lume-data-${CACHE_VERSION}`;
const KNOWN_CACHES = [SHELL_CACHE, DATA_CACHE];

const SHELL_ASSETS = [
	"/",
	"/index.html",
	"/app.js",
	"/style.css",
	"/manifest.webmanifest",
	"/icons/icon-192.png",
	"/icons/icon-512.png",
	"/icons/icon-maskable-512.png",
	"/icons/apple-touch-icon.png",
	"/brand/logo-vertical.svg",
	"/brand/logo-horizontal.svg",
];

/** Dados que vale guardar para uso offline (GET, mesma origem). */
const CACHEABLE_API = [
	"/api/verse",
	"/api/devotional",
	"/api/stories",
	"/api/plans",
	"/api/bible/translations",
	"/api/bible/books",
	"/api/bible/chapter",
	"/api/bible/search",
	"/api/studies",
];

self.addEventListener("install", (event) => {
	event.waitUntil(
		(async () => {
			const cache = await caches.open(SHELL_CACHE);
			// Um asset que falhe não pode impedir a instalação do SW.
			await Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(asset)));
			await self.skipWaiting();
		})(),
	);
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			const names = await caches.keys();
			await Promise.all(
				names
					.filter((name) => name.startsWith("lume-") && !KNOWN_CACHES.includes(name))
					.map((name) => caches.delete(name)),
			);
			await self.clients.claim();
		})(),
	);
});

/** Rede lenta/morta não pode travar o app: desiste e usa o cache. */
function fetchWithTimeout(request, timeoutMs) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function networkFirst(event, cacheName, fallbackUrl, ignoreSearch = false) {
	const { request } = event;
	const cache = await caches.open(cacheName);
	const cached =
		(await cache.match(request, { ignoreSearch, ignoreVary: true })) ||
		(fallbackUrl ? await cache.match(fallbackUrl, { ignoreVary: true }) : undefined);
	const network = (async () => {
		const response = await fetchWithTimeout(request, 4000);
		if (response.ok) {
			await cache.put(request, response.clone());
		}
		return response;
	})();
	if (!cached) return network;
	// Com cópia guardada, rede lenta/morta não trava o app: espera no
	// máximo 3s pela versão nova e, se não vier, usa a cópia (a rede
	// continua em segundo plano e atualiza o cache para a próxima vez).
	try {
		event.waitUntil(network.catch(() => {}));
	} catch {
		// waitUntil tardio pode ser recusado; a resposta em cache já basta.
	}
	return Promise.race([
		network.catch(() => cached),
		new Promise((resolve) => setTimeout(() => resolve(cached), 3000)),
	]);
}

async function cacheFirst(request, cacheName) {
	const cache = await caches.open(cacheName);
	const cached = await cache.match(request, { ignoreVary: true });
	if (cached) return cached;
	// A Bíblia completa é o único download grande: prazo maior para ela.
	const timeoutMs = new URL(request.url).pathname === "/api/bible/offline" ? 60000 : 8000;
	const response = await fetchWithTimeout(request, timeoutMs);
	if (response.ok) {
		await cache.put(request, response.clone());
	}
	return response;
}

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET") return;

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;

	// Bíblia completa: baixa uma vez, depois é só do aparelho.
	if (url.pathname === "/api/bible/offline") {
		event.respondWith(cacheFirst(request, DATA_CACHE));
		return;
	}

	// Nunca guardar voz online, chave push nem endpoints de inscrição.
	if (url.pathname.startsWith("/api/")) {
		if (CACHEABLE_API.includes(url.pathname)) {
			event.respondWith(networkFirst(event, DATA_CACHE));
		}
		return;
	}

	// Navegação e código do app: sempre a versão nova quando online.
	if (
		request.mode === "navigate" ||
		url.pathname === "/" ||
		url.pathname === "/index.html" ||
		url.pathname === "/app.js" ||
		url.pathname === "/style.css" ||
		url.pathname === "/manifest.webmanifest"
	) {
		event.respondWith(
			networkFirst(
				event,
				SHELL_CACHE,
				request.mode === "navigate" ? "/index.html" : undefined,
				true,
			),
		);
		return;
	}

	// Ícones, marca e áudios já ouvidos: cache-first.
	if (
		url.pathname.startsWith("/icons/") ||
		url.pathname.startsWith("/brand/") ||
		url.pathname.startsWith("/audio/")
	) {
		event.respondWith(cacheFirst(request, SHELL_CACHE));
	}
});

self.addEventListener("push", (event) => {
	let payload = {
		title: "LUME · Versículo do dia",
		body: "Abra o app para ler o versículo de hoje.",
		icon: "/icons/icon-192.png",
		data: { url: "/" },
	};

	if (event.data) {
		try {
			payload = { ...payload, ...event.data.json() };
		} catch {
			payload.body = event.data.text();
		}
	}

	event.waitUntil(
		self.registration.showNotification(payload.title, {
			body: payload.body,
			icon: payload.icon,
			badge: payload.badge || payload.icon,
			tag: payload.tag || "versiculo-diario",
			data: payload.data || { url: "/" },
		}),
	);
});

self.addEventListener("notificationclick", (event) => {
	event.notification.close();
	const data = event.notification.data || {};
	const url = new URL(data.url || "/", self.location.origin);
	if (data.book) url.searchParams.set("book", data.book);
	if (data.chapter) url.searchParams.set("chapter", String(data.chapter));
	if (data.verse) url.searchParams.set("verse", String(data.verse));

	event.waitUntil(
		self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
			for (const client of clients) {
				if (new URL(client.url).origin === url.origin) {
					client.navigate(url.href);
					return client.focus();
				}
			}
			return self.clients.openWindow(url.href);
		}),
	);
});
