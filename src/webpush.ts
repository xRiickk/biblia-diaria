import {
	buildPushPayload,
	type PushSubscription,
	type VapidKeys,
} from "@block65/webcrypto-web-push";

const VAPID_KV_KEY = "vapid";

export type StoredVapidKeys = {
	publicKey: string;
	privateKey: string;
};

export function uint8ArrayToBase64Url(bytes: Uint8Array): string {
	let binary = "";
	for (const byte of bytes) {
		binary += String.fromCodePoint(byte);
	}
	return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export function base64UrlToUint8Array(value: string): Uint8Array {
	const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
	const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
	return Uint8Array.from(atob(padded), (character) => character.codePointAt(0)!);
}

/** Gera (uma única vez) e recupera as chaves VAPID do servidor. */
export async function getVapidKeys(kv: KVNamespace): Promise<StoredVapidKeys> {
	const stored = await kv.get<StoredVapidKeys>(VAPID_KV_KEY, "json");
	if (stored?.publicKey && stored.privateKey) {
		return stored;
	}

	const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
		"sign",
		"verify",
	])) as CryptoKeyPair;
	const publicBuffer = (await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer;
	const publicRaw = new Uint8Array(publicBuffer);
	const privateJwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;

	const keys: StoredVapidKeys = {
		publicKey: uint8ArrayToBase64Url(publicRaw),
		privateKey: privateJwk.d!,
	};
	await kv.put(VAPID_KV_KEY, JSON.stringify(keys));
	return keys;
}

export function vapidConfig(keys: StoredVapidKeys, subject: string): VapidKeys {
	return {
		subject,
		publicKey: keys.publicKey,
		privateKey: keys.privateKey,
	};
}

/** Envia a notificação e devolve o status HTTP do serviço de push. */
export async function sendPush(
	subscription: PushSubscription,
	payload: unknown,
	keys: StoredVapidKeys,
	subject: string,
): Promise<number> {
	const request = await buildPushPayload(
		{
			data: payload as Record<string, string>,
			options: { ttl: 86_400, urgency: "normal", topic: "versiculo-diario" },
		},
		subscription,
		vapidConfig(keys, subject),
	);

	const response = await fetch(subscription.endpoint, {
		method: request.method,
		headers: request.headers,
		body: request.body,
	});

	// 410/404 significam inscrição expirada: o chamador deve removê-la.
	return response.status;
}
