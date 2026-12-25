/**
 * Lembrete mensal da família, para a agenda do celular (arquivo .ics, RFC 5545).
 * Proteção contra golpe é hábito: uma vez por mês, conferir limites do Pix, o Registrato, a
 * palavra-senha e conversar com quem você cuida sobre os golpes do momento. O arquivo é gerado no
 * aparelho; nada sai dele.
 */
import { AJUSTES } from "./protecao.js";

export interface OpcoesLembrete {
  dia: number; // dia do mês, 1 a 28 (existe em todo mês)
  hora: string; // "HH:MM"
  inicio: Date; // a partir de quando
  quem?: string; // nome de quem você cuida, opcional
}

const doisDig = (n: number) => String(n).padStart(2, "0");

/** Escapa texto de propriedade (RFC 5545, 3.3.11). */
export function escaparIcs(t: string): string {
  return t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Dobra linhas com mais de 75 bytes (RFC 5545, 3.1), sem partir caractere acentuado. */
export function dobrar(linha: string): string {
  const enc = new TextEncoder();
  const partes: string[] = [];
  let atual = "";
  for (const ch of linha) {
    const limite = partes.length ? 74 : 75; // a continuação começa com um espaço
    if (enc.encode(atual + ch).length > limite) {
      partes.push(atual);
      atual = ch;
    } else atual += ch;
  }
  partes.push(atual);
  return partes.join("\r\n ");
}

export function validarLembrete(o: OpcoesLembrete): void {
  if (!Number.isInteger(o.dia) || o.dia < 1 || o.dia > 28) throw new Error("Escolha um dia de 1 a 28.");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.hora)) throw new Error("Hora inválida.");
}

/** Primeira data com o dia escolhido, a partir de `inicio`. */
export function primeiraData(o: OpcoesLembrete): Date {
  const d = new Date(o.inicio.getFullYear(), o.inicio.getMonth(), o.dia);
  if (d < new Date(o.inicio.getFullYear(), o.inicio.getMonth(), o.inicio.getDate())) d.setMonth(d.getMonth() + 1);
  return d;
}

export function lembreteIcs(o: OpcoesLembrete): string {
  validarLembrete(o);
  const d = primeiraData(o);
  const [h, m] = o.hora.split(":");
  const data = `${d.getFullYear()}${doisDig(d.getMonth() + 1)}${doisDig(d.getDate())}`;
  const quem = o.quem?.trim();
  const itens = [
    ...AJUSTES.filter((a) => a.id.startsWith("limite") || a.id === "registrato").map((a) => a.titulo),
    "Relembrar a palavra-senha da família",
    `Conversar${quem ? ` com ${quem}` : ""} sobre os golpes do mês`,
  ];
  const descricao = "Revisão de segurança da família:\n" + itens.map((i) => `- ${i}`).join("\n") + "\nPergunta pro Neto, tela Proteger a conta.";
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pergunta pro Neto//Lembrete mensal//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:revisao-familia-${data}-${o.dia}@pergunta-pro-neto`,
    `DTSTAMP:${o.inicio.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`, // quando o arquivo foi criado
    `DTSTART:${data}T${h}${m}00`,
    "DURATION:PT20M",
    `RRULE:FREQ=MONTHLY;BYMONTHDAY=${o.dia}`,
    `SUMMARY:${escaparIcs(`Revisão de segurança da família${quem ? ` (${quem})` : ""}`)}`,
    `DESCRIPTION:${escaparIcs(descricao)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0M",
    `DESCRIPTION:${escaparIcs("Revisão de segurança da família")}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return linhas.map(dobrar).join("\r\n") + "\r\n";
}
