import { describe, expect, it } from "vitest";
import { tipoDeChave, dvCnpjOk } from "../../src/conferencia/index.js";

describe("tipoDeChave", () => {
  it.each([
    ["52998224725", "cpf"],
    ["11222333000181", "cnpj"],
    ["12ABC34501DE35", "cnpj"],
    ["fulano@exemplo.com", "email"],
    ["+5581999998888", "telefone"],
    ["123e4567-e12b-12d1-a456-426655440000", "aleatoria"],
    ["12345678900", "desconhecida"],
  ])("%s é %s", (chave, tipo) => {
    expect(tipoDeChave(chave)).toBe(tipo);
  });
});

describe("CNPJ alfanumérico", () => {
  it("aceita o exemplo da Receita e recusa DV errado", () => {
    expect(dvCnpjOk("12ABC34501DE35")).toBe(true);
    expect(dvCnpjOk("12ABC34501DE36")).toBe(false);
  });
});
