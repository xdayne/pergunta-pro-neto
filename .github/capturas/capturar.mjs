// Temporário: tira fotos das telas no tamanho de celular para revisar o visual novo.
import { mkdirSync, readFileSync } from "node:fs";
import puppeteer from "puppeteer-core";

const base = process.argv[2] ?? "http://localhost:4174/";
const telas = JSON.parse(readFileSync(new URL("./telas.json", import.meta.url), "utf8"));
mkdirSync("capturas-saida", { recursive: true });
const nav = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
for (const t of telas) {
  const p = await nav.newPage();
  await p.setViewport({ width: t.largura ?? 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(base + (t.url ?? ""), { waitUntil: "networkidle0" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "networkidle0" });
  for (const passo of t.passos ?? []) {
    if (passo.clicar) await p.click(passo.clicar);
    if (passo.digitar) await p.type(passo.digitar, passo.texto);
    if (passo.ir) await p.goto(base + passo.ir, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 300));
  }
  await p.screenshot({ path: `capturas-saida/${t.nome}.png`, fullPage: t.inteira !== false });
  await p.close();
  console.log("ok", t.nome);
}
await nav.close();
