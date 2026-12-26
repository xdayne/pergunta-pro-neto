import { expect, it } from "vitest";
import { avaliarCompra } from "../src/compra.js";
import { avaliarTrabalho, PASSOS_TRABALHO, PERGUNTAS_TRABALHO } from "../src/trabalho.js";

it("7 perguntas com ids únicos e passos com o MED", () => {
  expect(new Set(PERGUNTAS_TRABALHO.map((p) => p.id)).size).toBe(7);
  expect(PASSOS_TRABALHO.join(" ")).toContain("MED do Pix");
});

it("cobrar para começar ou golpe da tarefa já é perigo", () => {
  for (const id of ["pagar", "tarefa", "depositar", "dados"]) expect(avaliarTrabalho([id]).nivel).toBe("perigo");
  expect(avaliarTrabalho(["pagar"]).titulo).toBe("Não aceite: tem cara de golpe.");
});

it("sinais de atenção somam, e a regra é a mesma da compra", () => {
  expect(avaliarTrabalho(["desconhecido", "facil"]).nivel).toBe("atencao");
  expect(avaliarTrabalho(["desconhecido", "facil", "sem_empresa"]).nivel).toBe("perigo");
  expect(avaliarTrabalho([]).nivel).toBe("ok");
  expect(avaliarCompra(["so_pix", "anuncio", "pressa"]).nivel).toBe("perigo");
});
