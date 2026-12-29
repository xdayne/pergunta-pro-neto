import { expect, it } from "vitest";
import { avaliarEmprestimo, PASSOS_EMPRESTIMO, PERGUNTAS_EMPRESTIMO } from "../src/emprestimo.js";

it("6 perguntas e passos com MED e Banco Central", () => {
  expect(new Set(PERGUNTAS_EMPRESTIMO.map((p) => p.id)).size).toBe(6);
  expect(PASSOS_EMPRESTIMO.join(" ")).toContain("MED do Pix");
  expect(PASSOS_EMPRESTIMO.join(" ")).toContain("Banco Central");
});

it("taxa antes, Pix para pessoa ou senha é perigo", () => {
  for (const id of ["taxa", "pessoa", "senha"]) expect(avaliarEmprestimo([id]).nivel).toBe("perigo");
  expect(avaliarEmprestimo(["nome-sujo"]).nivel).toBe("atencao");
  expect(avaliarEmprestimo([]).nivel).toBe("ok");
});
