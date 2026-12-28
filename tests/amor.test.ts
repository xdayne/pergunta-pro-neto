import { expect, it } from "vitest";
import { avaliarAmor, PASSOS_AMOR, PERGUNTAS_AMOR } from "../src/amor.js";

it("8 perguntas com ids únicos e passos com busca por imagem e MED", () => {
  expect(new Set(PERGUNTAS_AMOR.map((p) => p.id)).size).toBe(8);
  const passos = PASSOS_AMOR.join(" ");
  expect(passos).toContain("busca por imagem");
  expect(passos).toContain("MED do Pix");
});

it("pedir dinheiro, taxa de presente, investimento ou fotos já é perigo", () => {
  for (const id of ["dinheiro", "presente", "investir", "fotos"]) expect(avaliarAmor([id]).nivel).toBe("perigo");
});

it("sinais de atenção somam", () => {
  expect(avaliarAmor(["video", "longe"]).nivel).toBe("atencao");
  expect(avaliarAmor(["video", "longe", "segredo"]).nivel).toBe("perigo");
  expect(avaliarAmor([]).nivel).toBe("ok");
});
