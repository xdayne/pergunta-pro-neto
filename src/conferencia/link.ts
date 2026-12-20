/**
 * Conferir um link: é o site de verdade do banco ou do governo, ou um que imita?
 * Golpe do boleto, da "regularização do CPF" e do "Pix devolvido" começa num link parecido com o
 * oficial (caixa-gov.com, itau-seguranca.net). Tudo é conferido no celular, sem abrir o link.
 */
import type { Alerta } from "./alertas.js";

/** Domínio oficial -> nome. Vale o próprio domínio e os subdomínios dele. */
export const OFICIAIS: Record<string, string> = {
  "gov.br": "Governo (.gov.br)",
  "bb.com.br": "Banco do Brasil",
  "caixa.gov.br": "Caixa",
  "itau.com.br": "Itaú",
  "bradesco.com.br": "Bradesco",
  "santander.com.br": "Santander",
  "nubank.com.br": "Nubank",
  "bancointer.com.br": "Banco Inter",
  "inter.co": "Banco Inter",
  "c6bank.com.br": "C6 Bank",
  "mercadopago.com.br": "Mercado Pago",
  "picpay.com": "PicPay",
  "sicredi.com.br": "Sicredi",
  "sicoob.com.br": "Sicoob",
  "correios.com.br": "Correios",
  "serasa.com.br": "Serasa",
  "bcb.gov.br": "Banco Central",
};

/** Palavra no endereço -> domínio oficial que ela deveria ter. */
const MARCAS: [RegExp, string][] = [
  [/caixa/, "caixa.gov.br"],
  [/itau/, "itau.com.br"],
  [/bradesco/, "bradesco.com.br"],
  [/santander/, "santander.com.br"],
  [/nubank|nu-?conta/, "nubank.com.br"],
  [/bancodobrasil|banco-do-brasil|\bbb-|-bb\b/, "bb.com.br"],
  [/correios/, "correios.com.br"],
  [/serasa/, "serasa.com.br"],
  [/picpay/, "picpay.com"],
  [/mercado-?pago/, "mercadopago.com.br"],
  [/\bgov\b|govbr|gov-br|receita|inss|detran|cpf|cnh|fgts|bolsa-?familia|pis-?pasep/, "gov.br"],
];

const ENCURTADORES = /^(bit\.ly|tinyurl\.com|cutt\.ly|is\.gd|t\.co|shorturl\.at|rebrand\.ly|encurtador\.com\.br|abre\.ai)$/;

export interface ResultadoLink {
  dominio: string | null;
  oficial: string | null; // nome da instituição quando o domínio é oficial
  alertas: Alerta[];
}

function oficialDe(host: string): string | null {
  // o mais específico primeiro: caixa.gov.br antes de gov.br
  for (const [dominio, nome] of Object.entries(OFICIAIS).sort((a, b) => b[0].length - a[0].length)) {
    if (host === dominio || host.endsWith(`.${dominio}`)) return nome;
  }
  if (host.endsWith(".gov.br")) return "Governo (.gov.br)";
  return null;
}

export function conferirLink(texto: string): ResultadoLink {
  const bruto = texto.trim();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(bruto) ? bruto : `https://${bruto}`);
    if (!url.hostname.includes(".")) throw new Error();
  } catch {
    return { dominio: null, oficial: null, alertas: [{ nivel: "atencao", mensagem: "Isto não parece um endereço de site." }] };
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  const alertas: Alerta[] = [];
  if (url.username || /@/.test(bruto.split("/").slice(0, 3).join("/"))) {
    alertas.push({ nivel: "perigo", mensagem: "Tem um @ antes do site: o que vem antes dele é enfeite, o site de verdade é o que vem depois." });
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    alertas.push({ nivel: "perigo", mensagem: "O endereço é só um número. Banco e governo sempre usam nome." });
  }
  if (host.split(".").some((p) => p.startsWith("xn--"))) {
    alertas.push({ nivel: "perigo", mensagem: "O endereço usa letras disfarçadas, de outro alfabeto, para imitar um site conhecido." });
  }
  if (ENCURTADORES.test(host)) {
    alertas.push({ nivel: "atencao", mensagem: "É link encurtado: esconde para onde leva. Não abra; entre pelo app oficial." });
  }
  if (url.protocol === "http:") {
    alertas.push({ nivel: "atencao", mensagem: "Começa com http, sem o s: a conexão não é protegida. Site de banco nunca é assim." });
  }
  const oficial = alertas.some((a) => a.nivel === "perigo") ? null : oficialDe(host);
  if (oficial) {
    alertas.push({ nivel: "info", mensagem: `É o endereço oficial: ${oficial}. Mesmo assim, prefira abrir pelo app ou digitando o endereço você mesmo.` });
    return { dominio: host, oficial, alertas };
  }
  const imitado = MARCAS.find(([re]) => re.test(host.replace(/\./g, "-")));
  if (imitado) {
    const nome = OFICIAIS[imitado[1]];
    alertas.push({ nivel: "perigo", mensagem: `Usa o nome “${nome}”, mas não é o site oficial (${imitado[1]}). É golpe.` });
  } else if (!alertas.length) {
    alertas.push({ nivel: "atencao", mensagem: "Não é site de banco nem de governo que eu conheça. Não digite senha nem pague por ele sem confirmar." });
  }
  return { dominio: host, oficial: null, alertas };
}

/** Links que aparecem dentro de uma mensagem colada (SMS, WhatsApp). */
export function linksNaMensagem(texto: string): string[] {
  const achados = texto.match(/\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?/gi) ?? [];
  return [...new Set(achados.map((l) => l.replace(/[.,;:!?)]+$/, "")))].slice(0, 5);
}
