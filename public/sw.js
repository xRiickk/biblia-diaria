self.addEventListener("install", () => {
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(self.clients.claim());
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
