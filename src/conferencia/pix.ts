import { crc16 } from "./crc16.js";
import { tipoDeChave, type TipoChave } from "./chave.js";
import type { Alerta } from "./alertas.js";

export interface Tlv { id: string; valor: string }

/**
 * Lê campos "id + tamanho + valor". O manual do Pix conta o tamanho em caracteres, mas há
 * gerador que conta em bytes (nome com acento, como "José", vira 5 bytes). Tenta do jeito
 * oficial e, se não fechar, tenta contando bytes, para não recusar um Pix verdadeiro.
 */
export function lerTlv(texto: string): Tlv[] {
  try {
    return lerTlvPor(texto);
  } catch (e) {
    if (!/[^\x00-\x7f]/.test(texto)) throw e;
    return lerTlvBytes(texto);
  }
}

function lerTlvBytes(texto: string): Tlv[] {
  const b = new TextEncoder().encode(texto);
  const dec = new TextDecoder();
  const itens: Tlv[] = [];
  let i = 0;
  while (i < b.length) {
    const cab = dec.decode(b.slice(i, i + 4));
    const tam = Number(cab.slice(2, 4));
    if (!/^\d{4}$/.test(cab) || i + 4 + tam > b.length) throw new Error(`Estrutura inválida na posição ${i}`);
    itens.push({ id: cab.slice(0, 2), valor: dec.decode(b.slice(i + 4, i + 4 + tam)) });
    i += 4 + tam;
  }
  return itens;
}

function lerTlvPor(texto: string): Tlv[] {
  const itens: Tlv[] = [];
  let i = 0;
  while (i < texto.length) {
    const id = texto.slice(i, i + 2);
    const tam = Number(texto.slice(i + 2, i + 4));
    if (!/^\d{2}$/.test(id) || !/^\d{2}$/.test(texto.slice(i + 2, i + 4)) || i + 4 + tam > texto.length) {
      throw new Error(`Estrutura inválida na posição ${i}`);
    }
    itens.push({ id, valor: texto.slice(i + 4, i + 4 + tam) });
    i += 4 + tam;
  }
  return itens;
}

export interface Pix {
  tipo: "estatico" | "dinamico";
  chave?: string;
  tipoChave?: TipoChave;
  urlCobranca?: string;
  descricao?: string;
  valor?: number;
  nomeRecebedor?: string;
  cidade?: string;
  txid?: string;
  crcValido: boolean;
  alertas: Alerta[];
}

export function ehPix(texto: string): boolean {
  return /^000201/.test(texto.trim()) && /br\.gov\.bcb\.pix/i.test(texto);
}

export function analisarPix(entrada: string): Pix {
  const texto = entrada.trim();
  const alertas: Alerta[] = [];
  const campos = lerTlv(texto);
  const get = (id: string) => campos.find((c) => c.id === id)?.valor;

  const crcInformado = get("63");
  const crcCalculado = crc16(texto.slice(0, texto.length - 4));
  const crcValido = texto.slice(-8, -4) === "6304" && crcInformado?.toUpperCase() === crcCalculado;
  if (!crcValido) {
    alertas.push({ nivel: "perigo", mensagem: "O código de verificação (CRC) não confere: o Pix foi alterado ou está corrompido. Não pague." });
  }

  const conta = campos.find((c) => /^(2[6-9]|[3-4]\d|5[01])$/.test(c.id) && /br\.gov\.bcb\.pix/i.test(c.valor));
  if (!conta) throw new Error("Não encontrei os dados de conta Pix (campo 26).");
  const sub = lerTlv(conta.valor);
  const sget = (id: string) => sub.find((c) => c.id === id)?.valor;

  const chave = sget("01");
  const urlCobranca = sget("25");
  const valorTxt = get("54");
  const valor = valorTxt ? Number(valorTxt) : undefined;
  const adicionais = get("62");
  const txid = adicionais ? lerTlv(adicionais).find((c) => c.id === "05")?.valor : undefined;

  if (get("53") && get("53") !== "986") alertas.push({ nivel: "perigo", mensagem: "Moeda diferente de Real (986)." });
  if (valor === undefined) alertas.push({ nivel: "atencao", mensagem: "Sem valor definido: você digita o valor. Confira com quem cobrou." });
  if (urlCobranca) {
    alertas.push({ nivel: "info", mensagem: `Pix dinâmico: os dados finais vêm do servidor ${urlCobranca.split("/")[0]}. Confira nome e valor no app do banco antes de confirmar.` });
  }
  const tipoChave = chave ? tipoDeChave(chave) : undefined;
  if (tipoChave === "cpf" || tipoChave === "telefone" || tipoChave === "email") {
    alertas.push({ nivel: "atencao", mensagem: "A chave pertence a uma pessoa física ou contato pessoal. Se a cobrança é de uma empresa, desconfie." });
  }
  if (tipoChave === "desconhecida") alertas.push({ nivel: "perigo", mensagem: "A chave Pix tem formato inválido." });

  return {
    tipo: urlCobranca ? "dinamico" : "estatico",
    chave, tipoChave, urlCobranca,
    descricao: sget("02"),
    valor,
    nomeRecebedor: get("59"),
    cidade: get("60"),
    txid: txid && txid !== "***" ? txid : undefined,
    crcValido, alertas,
  };
}

/** Gera um Pix estático "copia e cola" (útil para testes e para recebedores). */
export function gerarPix(p: { chave: string; nome: string; cidade: string; valor?: number; txid?: string; descricao?: string }): string {
  const f = (id: string, v: string) => id + String(v.length).padStart(2, "0") + v;
  const conta = f("00", "br.gov.bcb.pix") + f("01", p.chave) + (p.descricao ? f("02", p.descricao) : "");
  const corpo =
    f("00", "01") + f("26", conta) + f("52", "0000") + f("53", "986") +
    (p.valor !== undefined ? f("54", p.valor.toFixed(2)) : "") +
    f("58", "BR") + f("59", p.nome.slice(0, 25)) + f("60", p.cidade.slice(0, 15)) +
    f("62", f("05", p.txid ?? "***")) + "6304";
  return corpo + crc16(corpo);
}
