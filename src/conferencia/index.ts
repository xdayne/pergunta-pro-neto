export * from "./pix.js";
export * from "./boleto.js";
export * from "./chave.js";
export * from "./crc16.js";
export type { Alerta } from "./alertas.js";
import { ehPix, analisarPix } from "./pix.js";
import { ehBoleto, analisarBoleto } from "./boleto.js";

/** Detecta automaticamente se o texto é Pix ou boleto e analisa. */
export function conferir(texto: string, hoje = new Date()) {
  if (ehPix(texto)) return { tipo: "pix" as const, resultado: analisarPix(texto) };
  if (ehBoleto(texto)) return { tipo: "boleto" as const, resultado: analisarBoleto(texto, hoje) };
  throw new Error("Não reconheci um Pix copia e cola nem uma linha digitável de boleto.");
}
export * from "./mensagem.js";
export * from "./link.js";
export * from "./telefone.js";
