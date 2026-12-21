/**
 * Conferir um número de telefone que ligou ou mandou mensagem.
 * Não descobre de quem é (isso só a operadora sabe), mas pega os sinais que mais aparecem em golpe:
 * número de fora do Brasil no "troquei de número", DDD que não existe e central "do banco" ligando.
 */
import type { Alerta } from "./alertas.js";

/** DDDs em uso no Brasil (Anatel). */
export const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48, 49,
  51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92,
  93, 94, 95, 96, 97, 98, 99,
]);

export type TipoNumero = "celular" | "fixo" | "estrangeiro" | "central" | "telemarketing" | "pago" | "invalido";

export interface ResultadoTelefone {
  tipo: TipoNumero;
  numero: string; // formatado para mostrar
  alertas: Alerta[];
}

const LEMBRETE: Alerta = {
  nivel: "info",
  mensagem: "Número certo não prova quem é: golpista copia foto e nome. Na dúvida, ligue você para o número que já tinha.",
};

export function conferirTelefone(texto: string): ResultadoTelefone {
  const bruto = texto.trim();
  let d = bruto.replace(/\D/g, "");
  const internacional = bruto.startsWith("+") || d.startsWith("00");
  if (d.startsWith("00")) d = d.slice(2);
  if (internacional && !d.startsWith("55")) {
    return {
      tipo: "estrangeiro",
      numero: `+${d}`,
      alertas: [
        { nivel: "perigo", mensagem: `Número de fora do Brasil (não começa com +55). Parente ou empresa daqui tem +55. É o golpe mais comum do "troquei de número".` },
      ],
    };
  }
  if (internacional || (d.startsWith("55") && d.length >= 12)) d = d.slice(2);
  d = d.replace(/^0(?=[1-9]{2}\d{8,9}$)/, ""); // 0 + DDD de interurbano
  if (/^0303/.test(d)) {
    return { tipo: "telemarketing", numero: d, alertas: [{ nivel: "info", mensagem: "É telemarketing: a Anatel obriga o prefixo 0303. Não é o banco pedindo dados. Pode bloquear em naomeperturbe.com.br." }] };
  }
  if (/^0(500|900)/.test(d)) {
    return { tipo: "pago", numero: d, alertas: [{ nivel: "atencao", mensagem: "Número de serviço pago (0500/0900): ligar para ele custa caro. Não retorne." }] };
  }
  if (/^0800\d{6,7}$/.test(d) || /^(3003|4003|4004|4020|4090)\d{4}$/.test(d)) {
    return {
      tipo: "central",
      numero: d,
      alertas: [
        { nivel: "atencao", mensagem: "Número de central de atendimento. O número que aparece na tela pode ser falsificado: banco não liga pedindo senha, código ou Pix. Desligue e ligue você para o número do verso do cartão." },
      ],
    };
  }
  const ddd = Number(d.slice(0, 2));
  const resto = d.slice(2);
  if ((d.length === 10 || d.length === 11) && !DDDS.has(ddd)) {
    return { tipo: "invalido", numero: d, alertas: [{ nivel: "perigo", mensagem: `O DDD ${d.slice(0, 2)} não existe no Brasil. Número inventado.` }] };
  }
  if (d.length === 11 && resto.startsWith("9")) {
    return { tipo: "celular", numero: `(${d.slice(0, 2)}) ${resto.slice(0, 5)}-${resto.slice(5)}`, alertas: [LEMBRETE] };
  }
  if (d.length === 10 && /^[2-5]/.test(resto)) {
    return { tipo: "fixo", numero: `(${d.slice(0, 2)}) ${resto.slice(0, 4)}-${resto.slice(4)}`, alertas: [LEMBRETE] };
  }
  return { tipo: "invalido", numero: d, alertas: [{ nivel: "atencao", mensagem: "Isto não parece um número de telefone brasileiro completo, com DDD." }] };
}
