/**
 * Cartilha para imprimir: os sinais de golpe em letra grande, gerados da MESMA lista que o app usa
 * para ler mensagens. Feita para CRAS, igreja, grupo de convivência e sala de espera de UBS.
 * Uma folha A4, sem nome de pessoa e sem nada guardado.
 */
import { SINAIS_CARTILHA } from "./conferencia/mensagem.js";
import { PRAZO_MED_DIAS } from "./socorro.js";

export const REGRAS = [
  "Não pague com pressa. Desligue, respire e só depois decida.",
  "Ligue para a pessoa ou a empresa pelo número que você já tinha, nunca pelo que veio na mensagem.",
  "Antes de pagar, pergunte para alguém da família.",
];

export const SE_CAIU = [
  `Ligue na hora para o seu banco e peça a devolução pelo MED do Pix (prazo de até ${PRAZO_MED_DIAS} dias; quanto antes, melhor).`,
  "Faça o boletim de ocorrência, que pode ser pela internet na delegacia eletrônica do seu estado.",
  "Avise a família e os amigos: o golpista costuma tentar de novo com os contatos.",
];

export interface Cartilha {
  titulo: string;
  sinais: { titulo: string; exemplo: string; porque: string }[];
  regras: string[];
  seCaiu: string[];
}

export function cartilha(): Cartilha {
  return {
    titulo: `Golpe por mensagem: ${SINAIS_CARTILHA.length} sinais para desconfiar`,
    sinais: SINAIS_CARTILHA.map((s) => ({ titulo: s.titulo, exemplo: s.exemplo, porque: s.mensagem })),
    regras: REGRAS,
    seCaiu: SE_CAIU,
  };
}

/** Versão em texto, para colar no grupo do WhatsApp da comunidade. */
export function cartilhaTexto(): string {
  const c = cartilha();
  const l = [c.titulo.toUpperCase(), ""];
  c.sinais.forEach((s, i) => l.push(`${i + 1}. ${s.titulo}. Ex.: "${s.exemplo}"`));
  l.push("", "NA DÚVIDA", ...c.regras.map((r) => `- ${r}`), "", "SE CAIU NO GOLPE", ...c.seCaiu.map((r) => `- ${r}`));
  return l.join("\n");
}
