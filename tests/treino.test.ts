import { expect, it } from "vitest";
import { conferir } from "../src/conferencia/index.js";
import { recomendacao } from "../src/pedido.js";
import { CASOS, corrigir } from "../src/treino.js";

it("cada caso do treino é um código válido e o app mostra o que a lição diz", () => {
  for (const c of CASOS) {
    expect(conferir(c.codigo).resultado.alertas).toBeDefined();
    expect(recomendacao(c.codigo, c.esperado).nivel, c.id).toBe(c.nivelEsperado);
    expect(c.golpe).toBe(c.nivelEsperado === "perigo");
  }
});

it("corrige a resposta e sempre explica", () => {
  const golpe = CASOS.find((c) => c.golpe)!;
  expect(corrigir(golpe, false).acertou).toBe(true);
  expect(corrigir(golpe, true).texto).toMatch(/^Cuidado: era golpe\. /);
  const seguro = CASOS.find((c) => !c.golpe)!;
  expect(corrigir(seguro, true).texto).toMatch(/^Acertou!/);
});
