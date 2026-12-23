/**
 * Um "pedido de conferência" viaja dentro do próprio link (no #hash), então não existe servidor:
 * nada fica guardado em lugar nenhum, e o link só é visto por quem recebe a mensagem.
 */
import { conferir, MAX_MENSAGEM, sinaisDeGolpe } from "./conferencia/index.js";

export interface Pedido {
  /** Pix copia e cola ou linha digitável */
  codigo: string;
  /** Nome de quem está pedindo ajuda (ex.: "Vó Maria") */
  quem: string;
  /** Para quem a pessoa acha que está pagando (opcional) */
  esperado?: string;
  /** Quanto a pessoa acha que vai pagar (opcional) */
  valorEsperado?: number;
  /** Mensagem que veio junto com a cobrança (opcional), para checar sinais de golpe */
  mensagem?: string;
  /** Data do pedido, ISO */
  em: string;
}

export type Veredito = "pode" | "nao" | "ligar";

const paraBase64Url = (t: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const deBase64Url = (t: string) => {
  const b = atob(t.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)));
};

export function codificar(p: Pedido): string {
  return paraBase64Url(JSON.stringify({ c: p.codigo, q: p.quem, e: p.esperado, v: p.valorEsperado, m: p.mensagem, t: p.em }));
}

export function decodificar(hash: string): Pedido {
  const bruto = hash.replace(/^#/, "").replace(/^p=/, "");
  let d: { c?: unknown; q?: unknown; e?: unknown; v?: unknown; m?: unknown; t?: unknown };
  try {
    d = JSON.parse(deBase64Url(bruto));
  } catch {
    throw new Error("Link inválido ou incompleto.");
  }
  if (typeof d.c !== "string" || typeof d.q !== "string" || typeof d.t !== "string") throw new Error("Link inválido ou incompleto.");
  const v = typeof d.v === "number" && Number.isFinite(d.v) && d.v > 0 ? d.v : undefined;
  return { codigo: d.c, quem: d.q.slice(0, 40), esperado: typeof d.e === "string" ? d.e.slice(0, 60) : undefined, valorEsperado: v, mensagem: typeof d.m === "string" ? d.m.slice(0, MAX_MENSAGEM) : undefined, em: d.t };
}

export function linkDoPedido(base: string, p: Pedido): string {
  return `${base.split("#")[0]}#p=${codificar(p)}`;
}

const moeda = (v?: number) => (v === undefined ? "valor a definir" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));

/** Resumo de uma linha para a mensagem de WhatsApp. */
export function resumo(codigo: string): string {
  const r = conferir(codigo);
  if (r.tipo === "pix") return `Pix para ${r.resultado.nomeRecebedor ?? "recebedor não informado"}, ${moeda(r.resultado.valor)}`;
  const b = r.resultado;
  return `Boleto ${b.banco?.nome ?? b.segmento ?? ""}, ${moeda(b.valor)}`.replace("  ", " ");
}

export function mensagemPedido(p: Pedido, link: string): string {
  return `Oi! Aqui é ${p.quem}. Antes de pagar, você pode conferir pra mim? ${resumo(p.codigo)}.${p.esperado ? ` Acho que é para: ${p.esperado}.` : ""}\n\nAbra aqui: ${link}`;
}

export function mensagemResposta(v: Veredito, p: Pedido): string {
  const r = resumo(p.codigo);
  if (v === "pode") return `Conferi: PODE PAGAR. (${r})`;
  if (v === "nao") return `NÃO PAGUE! Parece golpe ou tem algo errado. (${r}) Me liga antes de fazer qualquer coisa.`;
  return `Espera, não pague ainda. Vou te ligar para a gente ver juntos. (${r})`;
}

/**
 * Número no formato que o WhatsApp exige: só dígitos, com o código do país.
 * Quem digita "(11) 98888-7777" esquece o 55; sem ele o WhatsApp diz que o número é inválido.
 * Aceita também "0 11 ..." (zero do DDD) e "+55 ...". Devolve null se não der para usar.
 */
export function numeroWhatsApp(telefone: string): string | null {
  let n = telefone.replace(/\D/g, "").replace(/^00/, "");
  if (/^0\d{10,11}$/.test(n)) n = n.slice(1);
  if (/^\d{10,11}$/.test(n)) n = `55${n}`;
  if (/^55\d{10,11}$/.test(n)) {
    const ddd = Number(n.slice(2, 4));
    return ddd >= 11 ? n : null;
  }
  // Número de outro país, já com o código: deixa como veio.
  return /^[1-9]\d{9,14}$/.test(n) && !n.startsWith("55") ? n : null;
}

export function linkWhatsApp(texto: string, telefone?: string): string {
  const num = telefone ? numeroWhatsApp(telefone) ?? "" : "";
  return `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;
}

/** "187,40", "R$ 1.234,56" ou "50" viram número; vazio ou bobagem vira undefined. */
export function lerValor(texto: string): number | undefined {
  const limpo = texto.replace(/[R$\s]/g, "");
  if (!limpo) return undefined;
  const n = Number(limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : undefined;
}

const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Recomendação automática para mostrar ao familiar (ele decide). */
export function recomendacao(codigo: string, esperado?: string, valorEsperado?: number, mensagem?: string): { nivel: "perigo" | "atencao" | "ok"; texto: string } {
  const r = conferir(codigo);
  const sinais = mensagem ? sinaisDeGolpe(mensagem) : [];
  if (sinais.length >= 2) {
    return { nivel: "perigo", texto: `A mensagem que veio junto tem ${sinais.length} sinais de golpe. ${sinais[0].mensagem}` };
  }
  const alertas = [...sinais, ...r.resultado.alertas];
  if (r.tipo === "pix" && esperado && r.resultado.nomeRecebedor) {
    const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!norm(r.resultado.nomeRecebedor).includes(norm(esperado).slice(0, 5)) && !norm(esperado).includes(norm(r.resultado.nomeRecebedor).slice(0, 5))) {
      return { nivel: "perigo", texto: `O dinheiro vai para "${r.resultado.nomeRecebedor}", mas ${"a pessoa"} acha que é para "${esperado}".` };
    }
  }
  if (valorEsperado) {
    const cobrado = r.resultado.valor;
    if (cobrado === undefined) {
      return { nivel: "atencao", texto: `O código não traz valor: ele será digitado na hora. Confira que é ${reais(valorEsperado)}.` };
    }
    const diferenca = Math.abs(cobrado - valorEsperado);
    if (diferenca > Math.max(0.01, valorEsperado * 0.01)) {
      return {
        nivel: cobrado > valorEsperado ? "perigo" : "atencao",
        texto: `O código cobra ${reais(cobrado)}, mas ${"a pessoa"} esperava ${reais(valorEsperado)}.`,
      };
    }
  }
  if (alertas.some((a) => a.nivel === "perigo")) return { nivel: "perigo", texto: alertas.find((a) => a.nivel === "perigo")!.mensagem };
  if (alertas.some((a) => a.nivel === "atencao")) return { nivel: "atencao", texto: alertas.filter((a) => a.nivel === "atencao").map((a) => a.mensagem).join(" ") };
  return { nivel: "ok", texto: "Nenhum sinal de problema no código. Confira se a cobrança é esperada." };
}

/**
 * Decide se uma leitura da câmera serve. QR Code: Pix ou link. Código de barras (ITF, o do boleto):
 * só 44 dígitos com dígito verificador certo, porque uma leitura torta costuma vir com número faltando.
 */
export function aceitarLeitura(formato: string, valor: string): string | null {
  const v = valor.trim();
  if (formato === "qr_code") return v || null;
  if (formato === "itf") {
    if (!/^\d{44}$/.test(v)) return null;
    try {
      const r = conferir(v);
      return r.tipo === "boleto" && r.resultado.valido ? v : null;
    } catch {
      return null;
    }
  }
  return null;
}

export interface Contato {
  nome: string;
  telefone: string;
}

export const MAX_CONTATOS = 3;

/** Até 3 pessoas de confiança, com WhatsApp válido (DDD + número), sem repetir o mesmo número. */
export function contatosValidos(lista: Contato[]): Contato[] {
  const vistos = new Set<string>();
  const saida: Contato[] = [];
  for (const c of lista) {
    const num = numeroWhatsApp(c.telefone);
    if (!num || vistos.has(num)) continue;
    vistos.add(num);
    saida.push({ nome: c.nome.trim() || `Contato ${saida.length + 1}`, telefone: num });
    if (saida.length === MAX_CONTATOS) break;
  }
  return saida;
}
