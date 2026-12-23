import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

/** Os mesmos cabeçalhos de segurança do site no ar (public/_headers), para testar como em produção. */
function cabecalhosDeProducao(): Record<string, string> {
  const saida: Record<string, string> = {};
  for (const linha of readFileSync(new URL("./public/_headers", import.meta.url), "utf8").split("\n")) {
    const m = /^\s+([\w-]+):\s*(.+)$/.exec(linha);
    if (m) saida[m[1]] = m[2].trim();
  }
  return saida;
}

export default defineConfig({ base: "./", build: { outDir: "site" }, preview: { headers: cabecalhosDeProducao() } });
