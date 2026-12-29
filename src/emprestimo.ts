/**
 * "Empréstimo aprovado, mesmo com nome sujo, é só pagar a taxa de liberação": golpe do empréstimo
 * com taxa antecipada. Mira quem está negativado ou precisa de dinheiro rápido. A pessoa paga
 * "seguro", "IOF" ou "cadastro" por Pix e o dinheiro nunca chega; às vezes pedem uma segunda taxa.
 * Instituição de verdade desconta tarifas e IOF do valor liberado, nunca cobra antes.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_EMPRESTIMO: PerguntaCompra[] = [
  {
    id: "taxa",
    texto: "Pediram para pagar uma taxa, seguro, IOF ou \"liberação\" antes de o dinheiro cair?",
    nivel: "perigo",
    alerta: "Empréstimo de verdade nunca cobra antes: as taxas já vêm descontadas do valor.",
  },
  {
    id: "pessoa",
    texto: "O Pix é para uma pessoa ou para um nome diferente do nome da empresa?",
    nivel: "perigo",
    alerta: "Empresa recebe na conta dela, com o mesmo nome e CNPJ.",
  },
  {
    id: "senha",
    texto: "Pediram a senha do banco, do gov.br ou o código que chegou por SMS?",
    nivel: "perigo",
    alerta: "Com isso pegam empréstimo de verdade no seu nome.",
  },
  {
    id: "nome-sujo",
    texto: "Prometem aprovar mesmo com nome sujo, sem consultar nada?",
    nivel: "atencao",
    alerta: "Aprovação garantida sem análise é isca.",
  },
  {
    id: "sem-pedir",
    texto: "A oferta chegou por WhatsApp, rede social ou ligação sem você ter pedido?",
    nivel: "atencao",
    alerta: "Golpista procura a vítima; banco não manda oferta de empréstimo por mensagem de número desconhecido.",
  },
  {
    id: "pressa",
    texto: "Dizem que a oferta acaba hoje ou que o valor \"já está reservado\" para você?",
    nivel: "atencao",
    alerta: "Pressa é para você não pesquisar.",
  },
];

export const PASSOS_EMPRESTIMO = [
  "Não pague nada para receber empréstimo. Taxa cobrada antes é golpe.",
  "Procure o seu próprio banco ou confira se a empresa é autorizada no site do Banco Central, em \"Encontre uma instituição\".",
  "Já pagou? Peça ao seu banco a devolução pelo MED do Pix (até 80 dias depois) e registre boletim de ocorrência.",
  "Nome sujo? A renegociação de dívidas é gratuita no Serasa, no Desenrola e no próprio banco.",
];

export function avaliarEmprestimo(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_EMPRESTIMO, sim, {
    perigo: "Pare: é o golpe do empréstimo com taxa antecipada.",
    atencao: "Cuidado: confira a empresa antes de mandar qualquer dado.",
    ok: "Nenhum sinal de golpe. Mesmo assim, compare os juros (CET) com o do seu banco.",
  });
}
