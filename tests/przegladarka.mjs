// Sterowanie ukrytą przeglądarką (Chrome lub Edge) w testach.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const czekaj = (ms) => new Promise((r) => setTimeout(r, ms));
const EXE = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
export async function uruchom({ port, debug }) {
  if (!EXE) throw new Error('Nie znaleziono Chrome ani Edge.'); const zrzuty = path.join(ROOT, 'tests', 'zrzuty'); fs.mkdirSync(zrzuty, { recursive: true });
  const serwer = spawn(process.execPath, [path.join(ROOT, 'narzedzia', 'serwer.mjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' }), profil = fs.mkdtempSync(path.join(os.tmpdir(), 'druty-test-'));
  const prz = spawn(EXE, ['--headless=new', `--remote-debugging-port=${debug}`, `--user-data-dir=${profil}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' }), bledy = [];
  let cel; for (let i = 0; i < 80 && !cel; i++) { try { cel = await (await fetch(`http://127.0.0.1:${debug}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { await czekaj(250); } }
  const ws = new WebSocket(cel.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let nr = 0; const oczek = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id) { oczek.get(d.id)?.(d); oczek.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') bledy.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') bledy.push(d.params.args.map((a) => a.value ?? a.description).join(' ')); });
  const wyslij = (method, params = {}) => new Promise((ok, zle) => { const id = ++nr, t = setTimeout(() => zle(new Error(`brak odpowiedzi: ${method}`)), 45000); oczek.set(id, (d) => { clearTimeout(t); ok(d); }); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (k) => { const r = await wyslij('Runtime.evaluate', { expression: `(async()=>{${k}})()`, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
  const az = async (k, ms = 12000) => { for (const kon = Date.now() + ms; Date.now() < kon; await czekaj(80)) try { if (await js(`return ${k}`)) return true; } catch { /* strona się ładuje */ } return false; };
  const zrzut = async (n, calosc = false) => { const r = await wyslij('Page.captureScreenshot', { format: 'png', captureBeyondViewport: calosc }); fs.writeFileSync(path.join(zrzuty, `${n}.png`), Buffer.from(r.result.data, 'base64')); };
  const ekran = (w, h, mobile = w < 700, sk = 2) => wyslij('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? sk : 1, mobile });
  const plik = async (sel, sciezki) => { const d = await wyslij('DOM.getDocument', { depth: 1 }), n = await wyslij('DOM.querySelector', { nodeId: d.result.root.nodeId, selector: sel }); return wyslij('DOM.setFileInputFiles', { nodeId: n.result.nodeId, files: sciezki }); };
  await wyslij('Runtime.enable'); await wyslij('Page.enable'); await wyslij('DOM.enable'); await wyslij('Emulation.setFocusEmulationEnabled', { enabled: true });
  const baza = `http://localhost:${port}/`, idz = async (h, bez = true) => { await wyslij('Page.navigate', { url: `${baza}${bez ? '?bezsw' : ''}#/${h}` }); await az("document.querySelector('main')"); };
  const stop = async () => { prz.kill(); serwer.kill(); await czekaj(600); try { fs.rmSync(profil, { recursive: true, force: true }); } catch { /* Windows czasem trzyma pliki */ } };
  return { js, az, zrzut, ekran, plik, idz, wyslij, bledy, baza, stop, serwer };
}
