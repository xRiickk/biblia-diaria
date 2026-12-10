import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "biblia-diaria",
		compatibilityDate: "2026-11-23",
		entrypoint,
		env: {
			// Assinatura exibida ao serviço de push (RFC 8292).
			VAPID_SUBJECT: bindings.text("mailto:xcabelera@gmail.com"),
			// Guarda as inscrições de push e as chaves VAPID geradas.
			SUBS: bindings.kv(),
			// Token para o endpoint de teste (/api/send-test).
			ADMIN_TOKEN: bindings.secret(),
			// Voz online opcional do versículo (ElevenLabs Multilingual v2).
			ELEVENLABS_API_KEY: bindings.secret(),
		},
		triggers: [
			// 11:00 UTC = 08:00 no horário de Brasília (UTC-3).
			triggers.scheduled({ schedule: "0 11 * * *" }),
		],
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true },
		},
	},
});
