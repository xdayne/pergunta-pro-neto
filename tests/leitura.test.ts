import { expect, it } from "vitest";
import { analisarBoleto } from "../src/conferencia/index.js";
import { aceitarLeitura } from "../src/pedido.js";

const BARRAS = analisarBoleto("00190500954014481606906809350314337370000000100").codigoDeBarras;

it("aceita código de barras de boleto com 44 dígitos válidos", () => {
  expect(BARRAS).toHaveLength(44);
  expect(aceitarLeitura("itf", BARRAS)).toBe(BARRAS);
});

it("descarta leitura torta: dígito faltando ou verificador errado", () => {
  expect(aceitarLeitura("itf", BARRAS.slice(1))).toBeNull();
  const trocado = BARRAS.slice(0, 20) + ((Number(BARRAS[20]) + 1) % 10) + BARRAS.slice(21);
  expect(aceitarLeitura("itf", trocado)).toBeNull();
});

it("QR Code passa direto e outros formatos não", () => {
  expect(aceitarLeitura("qr_code", " 000201abc ")).toBe("000201abc");
  expect(aceitarLeitura("ean_13", "7891234567895")).toBeNull();
});
