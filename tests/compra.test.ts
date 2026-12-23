import { expect, it } from "vitest";
import { avaliarCompra, PASSOS_COMPRA, PERGUNTAS_COMPRA } from "../src/compra.js";

it("7 perguntas, ids únicos", () => {
  expect(PERGUNTAS_COMPRA).toHaveLength(7);
  expect(new Set(PERGUNTAS_COMPRA.map((p) => p.id)).size).toBe(7);
  expect(PASSOS_COMPRA.join(" ")).toContain("Receita Federal");
});

it("nenhum sinal é ok", () => {
  expect(avaliarCompra([])).toMatchObject({ nivel: "ok", alertas: [] });
});

it("um sinal grave já é perigo", () => {
  expect(avaliarCompra(["pix_pessoa"]).nivel).toBe("perigo");
  expect(avaliarCompra(["preco"]).titulo).toContain("Não compre");
});

it("sinais de atenção somam: 3 viram perigo", () => {
  expect(avaliarCompra(["so_pix", "anuncio"]).nivel).toBe("atencao");
  const r = avaliarCompra(["so_pix", "anuncio", "pressa", "inventado"]);
  expect(r.nivel).toBe("perigo");
  expect(r.alertas).toHaveLength(3);
});
