import { expect, it } from "vitest";
import { avaliarVenda, PASSOS_VENDA, PERGUNTAS_VENDA } from "../src/venda.js";

it("6 perguntas e passos com extrato", () => {
  expect(new Set(PERGUNTAS_VENDA.map((p) => p.id)).size).toBe(6);
  expect(PASSOS_VENDA[0]).toContain("extrato");
});

it("comprovante, pagou a mais, link ou código é perigo", () => {
  for (const id of ["comprovante", "a-mais", "link-receber", "codigo"]) expect(avaliarVenda([id]).nivel).toBe("perigo");
  expect(avaliarVenda(["fora"]).nivel).toBe("atencao");
  expect(avaliarVenda([]).nivel).toBe("ok");
});
