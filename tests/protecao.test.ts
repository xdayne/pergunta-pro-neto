import { expect, it } from "vitest";
import { AJUSTES, progresso } from "../src/protecao.js";

it("6 ajustes, cada um com como e por quê", () => {
  expect(AJUSTES).toHaveLength(6);
  expect(new Set(AJUSTES.map((a) => a.id)).size).toBe(6);
  for (const a of AJUSTES) expect(a.como.length > 10 && a.porque.length > 10).toBe(true);
});

it("conta só ids conhecidos e sem repetir", () => {
  expect(progresso(["aviso", "aviso", "inventado"])).toMatchObject({ feitos: 1, texto: "1 de 6 ajustes feitos" });
  expect(progresso(AJUSTES.map((a) => a.id)).texto).toBe("Os 6 ajustes feitos. Conta mais protegida!");
});
