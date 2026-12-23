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

/** Nome do desenho de cada parte da cartilha (os desenhos ficam em src/web/icones.ts). */
export type Icone =
  | "numero" | "ameaca" | "pressa" | "senha" | "taxa" | "link" | "central" | "segredo"
  | "pare" | "ligue" | "familia" | "banco" | "boletim" | "avise";

/** Desenho de cada sinal, pelo título. Um sinal novo sem desenho quebra o teste. */
export const ICONE_DO_SINAL: Record<string, Icone> = {
  "Diz que trocou de número": "numero",
  "Ameaça cortar ou sujar o nome": "ameaca",
  "Tem pressa demais": "pressa",
  "Pede senha ou código": "senha",
  "Cobra taxa para liberar dinheiro": "taxa",
  "Manda link encurtado": "link",
  "Fala em central de segurança": "central",
  "Pede segredo": "segredo",
};

export interface Passo {
  icone: Icone;
  curto: string;
  texto: string;
}

export interface Cartilha {
  titulo: string;
  sinais: { titulo: string; exemplo: string; porque: string; icone: Icone }[];
  regras: string[];
  seCaiu: string[];
  /** As mesmas regras, com uma palavra grande e um desenho, para a folha impressa. */
  passosDuvida: Passo[];
  passosSeCaiu: Passo[];
}

const comPalavra = (textos: string[], extras: [Icone, string][]): Passo[] =>
  textos.map((texto, i) => ({ icone: extras[i][0], curto: extras[i][1], texto }));

export function cartilha(): Cartilha {
  return {
    titulo: `Golpe por mensagem: ${SINAIS_CARTILHA.length} sinais para desconfiar`,
    sinais: SINAIS_CARTILHA.map((s) => ({
      titulo: s.titulo,
      exemplo: s.exemplo,
      porque: s.mensagem,
      icone: ICONE_DO_SINAL[s.titulo] ?? "ameaca",
    })),
    regras: REGRAS,
    seCaiu: SE_CAIU,
    passosDuvida: comPalavra(REGRAS, [["pare", "Pare"], ["ligue", "Ligue você"], ["familia", "Pergunte"]]),
    passosSeCaiu: comPalavra(SE_CAIU, [["banco", "Banco"], ["boletim", "Boletim"], ["avise", "Avise"]]),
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
