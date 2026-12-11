/**
 * Testes de ponta a ponta das abas e dos fluxos principais do LUME.
 *
 * Sem dependência nova: sobe o servidor real (`cf dev`), abre o app num
 * Chromium headless e conversa com ele pelo protocolo CDP usando o
 * WebSocket nativo do Node. Rode com `npm run test:e2e`.
 *
 * Variáveis opcionais:
 * - E2E_BASE_URL: usa um servidor já rodando em vez de subir o `cf dev`.
 * - CHROME_BIN: caminho do Chromium/Chrome (senão procura nos lugares comuns).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = new URL("..", import.meta.url).pathname;
const PORT = 5199;
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

let failures = 0;
function check(name, condition, detail = "") {
	if (condition) {
		console.log(`  ✓ ${name}`);
	} else {
		failures += 1;
		console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
	}
}

function findChrome() {
	if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) {
		return process.env.CHROME_BIN;
	}
	const cache = join(homedir(), ".cache", "ms-playwright");
	if (existsSync(cache)) {
		for (const dir of readdirSync(cache).sort().reverse()) {
			for (const rel of [
				join("chrome-linux64", "chrome"),
				join("chrome-linux", "chrome"),
				join("chrome-headless-shell-linux64", "chrome-headless-shell"),
			]) {
				const candidate = join(cache, dir, rel);
				if (existsSync(candidate)) return candidate;
			}
		}
	}
	for (const candidate of [
		"/opt/meta-chromium/chrome",
		"/usr/bin/chromium",
		"/usr/bin/chromium-browser",
		"/usr/bin/google-chrome",
		"/usr/bin/google-chrome-stable",
	]) {
		if (existsSync(candidate)) return candidate;
	}
	return null;
}

async function waitForServer(url, timeoutMs = 60_000) {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		try {
			const response = await fetch(`${url}/api/verse`);
			if (response.ok) return;
		} catch {
			// servidor ainda subindo
		}
		await sleep(500);
	}
	throw new Error(`servidor não respondeu em ${url}`);
}

/** Cliente CDP mínimo sobre o WebSocket nativo. */
class Cdp {
	constructor(ws) {
		this.ws = ws;
		this.nextId = 1;
		this.pending = new Map();
		this.listeners = new Map();
		ws.addEventListener("message", (event) => {
			const message = JSON.parse(event.data);
			if (message.id && this.pending.has(message.id)) {
				const { resolve, reject } = this.pending.get(message.id);
				this.pending.delete(message.id);
				if (message.error) reject(new Error(JSON.stringify(message.error)));
				else resolve(message.result);
			} else if (message.method) {
				for (const listener of this.listeners.get(message.method) ?? []) {
					listener(message.params, message.sessionId);
				}
			}
		});
	}

	static async connect(url) {
		const ws = new WebSocket(url);
		await new Promise((resolve, reject) => {
			ws.addEventListener("open", resolve, { once: true });
			ws.addEventListener("error", reject, { once: true });
		});
		return new Cdp(ws);
	}

	send(method, params = {}, sessionId) {
		const id = this.nextId++;
		return new Promise((resolve, reject) => {
			this.pending.set(id, { resolve, reject });
			this.ws.send(JSON.stringify({ id, method, params, sessionId }));
		});
	}

	on(method, listener) {
		const list = this.listeners.get(method) ?? [];
		list.push(listener);
		this.listeners.set(method, list);
	}
}

async function main() {
	const chromeBin = findChrome();
	if (!chromeBin) {
		console.error(
			"Chromium não encontrado. Instale um Chrome/Chromium ou defina CHROME_BIN=/caminho/do/chrome.",
		);
		process.exit(2);
	}

	let server = null;
	if (!process.env.E2E_BASE_URL) {
		server = spawn(
			join(ROOT, "node_modules", ".bin", "cf"),
			["dev", "--", "--port", String(PORT), "--strictPort"],
			{ cwd: ROOT, detached: true, stdio: "ignore" },
		);
	}
	const profile = mkdtempSync(join(tmpdir(), "lume-e2e-"));
	const chrome = spawn(
		chromeBin,
		[
			"--headless=new",
			"--disable-gpu",
			"--no-sandbox",
			"--remote-debugging-port=0",
			`--user-data-dir=${profile}`,
			"about:blank",
		],
		{ detached: true, stdio: ["ignore", "ignore", "pipe"] },
	);

	const cleanup = () => {
		for (const child of [chrome, server]) {
			if (!child) continue;
			try {
				process.kill(-child.pid, "SIGTERM");
			} catch {
				child.kill("SIGTERM");
			}
		}
		rmSync(profile, { recursive: true, force: true });
	};

	try {
		await waitForServer(BASE_URL);
		const wsUrl = await new Promise((resolve, reject) => {
			let buffer = "";
			const timer = setTimeout(() => reject(new Error("Chromium não abriu o CDP")), 30_000);
			chrome.stderr.on("data", (chunk) => {
				buffer += chunk;
				const match = buffer.match(/DevTools listening on (ws:\/\/\S+)/);
				if (match) {
					clearTimeout(timer);
					resolve(match[1]);
				}
			});
		});
		const cdp = await Cdp.connect(wsUrl);
		const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
		const { sessionId } = await cdp.send("Target.attachToTarget", {
			targetId,
			flatten: true,
		});
		const exceptions = [];
		cdp.on("Runtime.exceptionThrown", (params) => {
			exceptions.push(params.exceptionDetails?.text ?? "exceção sem texto");
		});
		await cdp.send("Page.enable", {}, sessionId);
		await cdp.send("Runtime.enable", {}, sessionId);
		await cdp.send(
			"Emulation.setDeviceMetricsOverride",
			{ width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
			sessionId,
		);

		const evaluate = async (expression) => {
			const { result, exceptionDetails } = await cdp.send(
				"Runtime.evaluate",
				{ expression, awaitPromise: true, returnByValue: true },
				sessionId,
			);
			if (exceptionDetails) {
				throw new Error(
					`erro ao avaliar no navegador: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`,
				);
			}
			return result.value;
		};
		const waitFor = async (name, expression, timeoutMs = 20_000) => {
			const deadline = Date.now() + timeoutMs;
			while (Date.now() < deadline) {
				try {
					if (await evaluate(`Boolean(${expression})`)) return true;
				} catch {
					// página ainda carregando; tenta de novo
				}
				await sleep(250);
			}
			check(name, false, `tempo esgotado esperando: ${expression}`);
			return false;
		};
		const clickTab = async (tab) => {
			// Repete o clique: a inicialização do app pode restaurar a aba da
			// URL depois do primeiro clique se ele cair cedo demais.
			const deadline = Date.now() + 20_000;
			while (Date.now() < deadline) {
				await evaluate(`document.querySelector('[data-tab="${tab}"]').click()`);
				await sleep(300);
				const active = await evaluate(
					`document.querySelector('[data-tab="${tab}"]').getAttribute('aria-selected') === 'true' &&
					 !document.querySelector('[data-panel="${tab}"]').hidden`,
				);
				if (active) return;
			}
			check(`aba ${tab} ativa`, false, "clique não ativou a aba");
		};

		console.log(`e2e do LUME em ${BASE_URL} (Chromium: ${chromeBin})`);
		await cdp.send("Page.navigate", { url: `${BASE_URL}/` }, sessionId);

		console.log("Hoje");
		await waitFor(
			"versículo do dia carregado",
			`document.querySelector('#verse-text').textContent.trim().length > 0 &&
			 document.querySelector('#verse-reference').textContent.includes(':')`,
		);
		check(
			"versículo com referência e texto",
			await evaluate(`document.querySelector('#verse-reference').textContent.trim().length > 0`),
		);
		await waitFor(
			"card do devocional na Hoje",
			`!document.querySelector('#today-devotional').hidden`,
		);
		check(
			"sem rolagem horizontal no mobile",
			await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`),
		);

		console.log("Bíblia (leitor, favorito, nota)");
		await clickTab("biblia");
		await waitFor(
			"capítulo renderizado",
			`document.querySelectorAll('#chapter-text p[id^="verse-"]').length > 0`,
		);
		check(
			"66 livros no seletor",
			(await evaluate(`document.querySelectorAll('#book option').length`)) === 66,
		);
		await evaluate(`document.querySelector('#chapter-text .verse__favorite').click()`);
		await waitFor(
			"favorito marcado",
			`document.querySelector('#chapter-text .verse__favorite').getAttribute('aria-pressed') === 'true'`,
		);
		await evaluate(`document.querySelector('#chapter-text .verse__note').click()`);
		await waitFor(
			"editor de nota abre",
			`document.querySelector('[data-panel="notas"]') && !document.querySelector('#note-editor').hidden`,
		);
		await evaluate(`{
			const field = document.querySelector('#note-text');
			field.value = 'nota do teste e2e';
			field.dispatchEvent(new Event('input', { bubbles: true }));
			document.querySelector('#save-note').click();
		}`);
		await waitFor(
			"nota salva aparece na lista",
			`document.querySelector('#notes-list').textContent.includes('nota do teste e2e')`,
		);
		check(
			"favorito aparece na aba Notas",
			await evaluate(`document.querySelectorAll('#favorites-list > *').length > 0`),
		);

		console.log("Estudos (devocional e planos)");
		await clickTab("estudos");
		await waitFor(
			"mapa do devocional com 30 dias",
			`document.querySelectorAll('.devotional-day-chip').length === 30`,
		);
		await waitFor("8 planos listados", `document.querySelectorAll('#plans-list > *').length === 8`);
		await evaluate(`document.querySelector('.devotional-day-chip').click()`);
		await waitFor(
			"página do dia 1 do devocional",
			`!document.querySelector('#devotional-day').hidden &&
			 document.querySelector('#devotional-day').textContent.includes('Salmos 119:105')`,
		);

		console.log("Notas e Ajustes");
		await clickTab("notas");
		check(
			"nota continua visível ao voltar",
			await evaluate(
				`document.querySelector('#notes-list').textContent.includes('nota do teste e2e')`,
			),
		);
		await clickTab("ajustes");
		check(
			"backup e uso offline presentes",
			await evaluate(
				`Boolean(document.querySelector('#export-data')) &&
				 Boolean(document.querySelector('#offline-status'))`,
			),
		);
		await waitFor(
			"estado offline resolvido",
			`document.querySelector('#offline-status').textContent.trim() !== 'Verificando…'`,
			30_000,
		);

		console.log("Persistência");
		await cdp.send("Page.reload", {}, sessionId);
		await waitFor(
			"versículo recarrega",
			`document.querySelector('#verse-text').textContent.trim().length > 0`,
		);
		await clickTab("notas");
		await waitFor(
			"nota e favorito sobrevivem ao recarregar",
			`document.querySelector('#notes-list').textContent.includes('nota do teste e2e') &&
			 document.querySelectorAll('#favorites-list > *').length > 0`,
		);

		check("sem exceções não tratadas no navegador", exceptions.length === 0, exceptions[0]);
	} finally {
		cleanup();
	}

	if (failures > 0) {
		console.error(`\ne2e: ${failures} verificação(ões) falharam`);
		process.exit(1);
	}
	console.log("\ne2e: tudo passou");
}

await main();
