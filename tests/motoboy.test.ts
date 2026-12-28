import { expect, it } from "vitest";
import { avaliarMotoboy, PASSOS_MOTOBOY, PERGUNTAS_MOTOBOY } from "../src/motoboy.js";

it("6 perguntas e passos com outro telefone e bloqueio", () => {
  expect(new Set(PERGUNTAS_MOTOBOY.map((p) => p.id)).size).toBe(6);
  expect(PASSOS_MOTOBOY.join(" ")).toContain("de outro telefone");
  expect(PASSOS_MOTOBOY.join(" ")).toContain("Bloqueie");
});

it("buscar cartão, senha, cortar ou linha presa é perigo", () => {
  for (const id of ["buscar", "senha", "cortar", "linha"]) expect(avaliarMotoboy([id]).nivel).toBe("perigo");
  expect(avaliarMotoboy(["clonado"]).nivel).toBe("atencao");
  expect(avaliarMotoboy([]).nivel).toBe("ok");
});
