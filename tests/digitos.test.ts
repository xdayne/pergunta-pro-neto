import { expect, it } from "vitest";
import { dicaDigitos } from "../src/conferencia/digitos.js";

it("conta os números e diz quanto falta", () => {
  expect(dicaDigitos("34191.79001 01043.510047 91020.150008 8 9999")).toBe(
    "Contei 37 números. A linha do boleto tem 47 (ou 48, nas contas de água, luz e telefone). Parece que faltam 10 números: confira bloco por bloco.",
  );
  expect(dicaDigitos("1".repeat(46))).toContain("falta 1 número");
  expect(dicaDigitos("1".repeat(50))).toContain("sobram 2 números");
});

it("fica quieto quando não parece boleto ou já tem o tamanho certo", () => {
  expect(dicaDigitos("abc123")).toBeNull();
  expect(dicaDigitos("1".repeat(47))).toBeNull();
  expect(dicaDigitos("11987654321")).toBeNull();
});
