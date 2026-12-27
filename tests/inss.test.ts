import { expect, it } from "vitest";
import { avaliarInss, PASSOS_INSS, PERGUNTAS_INSS } from "../src/inss.js";

it("7 perguntas com ids únicos e passos com Meu INSS e 135", () => {
  expect(new Set(PERGUNTAS_INSS.map((p) => p.id)).size).toBe(7);
  const passos = PASSOS_INSS.join(" ");
  expect(passos).toContain("Meu INSS");
  expect(passos).toContain("135");
  expect(passos).toContain("bloqueio do benefício para empréstimo");
});

it("taxa, senha, link de prova de vida ou devolver dinheiro já é perigo", () => {
  for (const id of ["taxa", "senha", "prova", "dinheiro"]) expect(avaliarInss([id]).nivel).toBe("perigo");
  expect(avaliarInss(["prova"]).alertas[0]).toContain("Prova de vida");
});

it("sinais de atenção somam", () => {
  expect(avaliarInss(["dizer_inss"]).nivel).toBe("atencao");
  expect(avaliarInss(["dizer_inss", "corte", "desconto"]).nivel).toBe("perigo");
  expect(avaliarInss([]).titulo).toContain("135");
});
