import { expect, it } from "vitest";
import { avaliarEngano, PASSOS_ENGANO, PERGUNTAS_ENGANO } from "../src/engano.js";

it("5 perguntas e passos com o botão Devolver", () => {
  expect(new Set(PERGUNTAS_ENGANO.map((p) => p.id)).size).toBe(5);
  expect(PASSOS_ENGANO.join(" ")).toContain('"Devolver"');
});

it("print sem dinheiro, outra chave ou link é perigo; mesmo sem sinal, manda usar Devolver", () => {
  for (const id of ["nao-caiu", "outra-chave", "link"]) expect(avaliarEngano([id]).nivel).toBe("perigo");
  expect(avaliarEngano(["pressa"]).nivel).toBe("atencao");
  expect(avaliarEngano([]).titulo).toContain("Devolver");
});
