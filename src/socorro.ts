/**
 * "Caí no golpe, e agora?": os passos das primeiras horas e o texto pronto para o banco e o B.O.
 * No Pix existe o MED (Mecanismo Especial de Devolução, Banco Central): o pedido é feito ao próprio
 * banco em até 80 dias, e quanto antes, mais chance de ainda haver dinheiro na conta do golpista.
 */
import { conferir } from "./conferencia/index.js";

export const PRAZO_MED_DIAS = 80;

export interface Ocorrido {
  codigo?: string;
  quando: string; // data e hora, "AAAA-MM-DDTHH:MM"
  valorPago?: number;
  comoFoi?: string;
}

const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dataHora = (s: string) => {
  const [d, h] = s.split("T");
  return `${d.split("-").reverse().join("/")}${h ? ` às ${h.slice(0, 5)}` : ""}`;
};

export function passos(tipo: "pix" | "boleto" | "desconhecido"): string[] {
  const banco =
    tipo === "boleto"
      ? "Ligue agora para o seu banco (telefone do verso do cartão) e conte que pagou um boleto falso. Peça para tentar bloquear o valor."
      : `Ligue agora para o seu banco (telefone do verso do cartão) e peça a devolução pelo MED do Pix. O prazo é de até ${PRAZO_MED_DIAS} dias, mas cada hora conta.`;
  return [
    banco,
    "Anote o número de protocolo que o banco der.",
    "Faça o Boletim de Ocorrência. Dá para fazer pela internet, na delegacia eletrônica do seu estado.",
    "Guarde o comprovante e tire print das mensagens. Não apague a conversa.",
    "Não pague nada para \"recuperar\" o dinheiro: quem oferece isso é golpista de novo.",
    "Avise a família. Se usaram o seu nome ou o seu WhatsApp, avise os contatos também.",
  ];
}

/** Texto para ler ao banco, colar no B.O. ou mandar para a família. */
export function relato(o: Ocorrido): { tipo: "pix" | "boleto" | "desconhecido"; texto: string } {
  const l: string[] = [];
  let tipo: "pix" | "boleto" | "desconhecido" = "desconhecido";
  l.push(`Fui vítima de golpe. Paguei em ${dataHora(o.quando)}${o.valorPago ? ` o valor de ${reais(o.valorPago)}` : ""}.`);
  if (o.codigo) {
    try {
      const r = conferir(o.codigo);
      tipo = r.tipo;
      if (r.tipo === "pix") {
        const x = r.resultado;
        l.push(`Foi um Pix para "${x.nomeRecebedor ?? "nome não informado"}"${x.cidade ? `, ${x.cidade}` : ""}.`);
        if (x.chave) l.push(`Chave Pix do recebedor: ${x.chave}.`);
        if (x.urlCobranca) l.push(`Cobrança gerada em: ${x.urlCobranca}.`);
        l.push("Peço a devolução pelo Mecanismo Especial de Devolução (MED) do Pix.");
      } else {
        const b = r.resultado;
        l.push(`Foi um boleto${b.banco ? ` do banco ${b.banco.codigo}${b.banco.nome ? ` (${b.banco.nome})` : ""}` : ""}.`);
        l.push(`Linha digitável: ${o.codigo.replace(/\s+/g, " ").trim()}.`);
      }
    } catch {
      l.push(`Código usado no pagamento: ${o.codigo.trim()}.`);
    }
  }
  if (o.comoFoi?.trim()) l.push(`Como foi: ${o.comoFoi.trim()}`);
  return { tipo, texto: l.join("\n") };
}
