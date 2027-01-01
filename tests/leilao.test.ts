import { expect, it } from "vitest";
import { avaliarLeilao, PASSOS_LEILAO, PERGUNTAS_LEILAO } from "../src/leilao.js";

it("6 perguntas e passos que mandam conferir a Junta Comercial e a conta", () => {
  expect(new Set(PERGUNTAS_LEILAO.map((p) => p.id)).size).toBe(6);
  const passos = PASSOS_LEILAO.join(" ");
  expect(passos).toContain("Junta Comercial");
  expect(passos).toContain("nome do leiloeiro");
});

it("conta de terceiro, sem matrícula ou sem visitação é perigo; preço baixo sozinho é atenção", () => {
  for (const id of ["conta", "matricula", "visita"]) expect(avaliarLeilao([id]).nivel).toBe("perigo");
  expect(avaliarLeilao(["preco"]).nivel).toBe("atencao");
  expect(avaliarLeilao([]).titulo).toContain("matrícula");
});
