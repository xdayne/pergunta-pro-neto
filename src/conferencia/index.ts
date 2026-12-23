export * from "./pix.js";
export * from "./boleto.js";
export * from "./chave.js";
export * from "./crc16.js";
export type { Alerta } from "./alertas.js";
import { ehPix, analisarPix } from "./pix.js";
import { ehBoleto, analisarBoleto } from "./boleto.js";

/**
 * Tira do texto colado só o código, do jeito que ele chega na vida real:
 * com quebra de linha no meio (WhatsApp e e-mail quebram linhas longas), espaço invisível,
 * ou dentro de uma mensagem ("Segue o Pix: 000201...", "Linha digitável: 2379...").
 */
export function extrairCodigo(texto: string): string {
  const t = texto.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, "").replace(/\u00A0/g, " ").trim();
  // Pix: do 000201 até o CRC (6304 + 4 caracteres), juntando as linhas quebradas.
  const inicio = t.search(/000201/);
  if (inicio >= 0 && /br\.gov\.bcb\.pix/i.test(t.replace(/\s+/g, ""))) {
    const resto = t.slice(inicio).replace(/[\r\n\t]+/g, "");
    const fim = resto.search(/6304[0-9A-Fa-f]{4}/);
    return (fim >= 0 ? resto.slice(0, fim + 8) : resto).trim();
  }
  // Boleto: o trecho com números, pontos e espaços que tenha 44, 47 ou 48 dígitos.
  for (const trecho of t.match(/[\d][\d.\s-]{30,}[\d]/g) ?? []) {
    const d = trecho.replace(/\D/g, "");
    if ([44, 47, 48].includes(d.length)) return trecho.trim();
  }
  return t;
}

/** Detecta automaticamente se o texto é Pix ou boleto e analisa. */
export function conferir(entrada: string, hoje = new Date()) {
  const texto = extrairCodigo(entrada);
  if (ehPix(texto)) return { tipo: "pix" as const, resultado: analisarPix(texto) };
  if (ehBoleto(texto)) return { tipo: "boleto" as const, resultado: analisarBoleto(texto, hoje) };
  throw new Error("Não reconheci um Pix copia e cola nem uma linha digitável de boleto.");
}

/**
 * Quando a pessoa cola só a chave Pix (CPF, celular, e-mail ou chave aleatória) em vez do
 * "copia e cola". A chave sozinha não diz o valor nem garante o nome, então não dá para conferir,
 * mas dá para explicar o que fazer. Devolve o tipo, ou null se não parece uma chave.
 */
export function pareceChavePix(texto: string): "cpf" | "cnpj" | "telefone" | "email" | "aleatoria" | null {
  const t = texto.trim();
  if (/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(t)) return "aleatoria";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return "email";
  const d = t.replace(/\D/g, "");
  if (/^[\d.\-/\s]+$/.test(t) && d.length === 14) return "cnpj";
  if (/^[\d.\-\s]+$/.test(t) && d.length === 11 && /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(t)) return "cpf";
  if (/^\+?[\d\s()\-]+$/.test(t) && (d.length === 10 || d.length === 11 || (d.startsWith("55") && (d.length === 12 || d.length === 13)))) return "telefone";
  return null;
}
export * from "./mensagem.js";
export * from "./link.js";
export * from "./telefone.js";
