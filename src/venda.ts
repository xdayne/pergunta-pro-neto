/**
 * Golpe contra quem vende pela internet (OLX, Marketplace, grupos de WhatsApp). O "comprador"
 * manda print de Pix agendado ou comprovante falso e um motoboy busca o produto antes de o
 * dinheiro cair; ou diz que pagou a mais e pede a diferença de volta; ou manda um link para
 * "receber o pagamento" que rouba os dados do cartão; ou pede o código que chegou por SMS, que na
 * verdade entrega a conta do WhatsApp ou do site de vendas.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_VENDA: PerguntaCompra[] = [
  {
    id: "comprovante",
    texto: "O comprador mandou print de comprovante ou de \"Pix agendado\", mas o dinheiro ainda não caiu na sua conta?",
    nivel: "perigo",
    alerta: "Print se falsifica em segundos e Pix agendado pode ser cancelado. Só vale o dinheiro no seu extrato.",
  },
  {
    id: "a-mais",
    texto: "Disse que pagou a mais e pediu para você devolver a diferença?",
    nivel: "perigo",
    alerta: "O pagamento \"a mais\" não existe: a diferença que você devolve é o golpe.",
  },
  {
    id: "link-receber",
    texto: "Mandou um link para você \"receber o pagamento\" ou \"liberar o dinheiro\"?",
    nivel: "perigo",
    alerta: "Para receber Pix você não precisa clicar em nada. O link rouba os dados do seu cartão ou do banco.",
  },
  {
    id: "codigo",
    texto: "Pediu o código de 6 números que chegou por SMS \"para confirmar a venda\"?",
    nivel: "perigo",
    alerta: "Esse código entrega a sua conta do WhatsApp ou do site de vendas para o golpista.",
  },
  {
    id: "motoboy",
    texto: "Quer mandar alguém buscar o produto logo, antes de você conferir o pagamento?",
    nivel: "atencao",
    alerta: "Entregue só depois de ver o dinheiro no extrato do seu banco.",
  },
  {
    id: "fora",
    texto: "Pediu para sair do chat do site e continuar pelo WhatsApp?",
    nivel: "atencao",
    alerta: "Fora do site você perde a proteção e o histórico da conversa.",
  },
];

export const PASSOS_VENDA = [
  "Abra o app do seu banco e confira o extrato. Entregue o produto só com o dinheiro lá.",
  "Não clique em link para receber pagamento e não passe código que chegou por SMS.",
  "Pagaram a mais? Não devolva por Pix: peça ao seu banco para conferir a transferência.",
  "Caiu no golpe? Registre boletim de ocorrência e avise o site onde anunciou.",
];

export function avaliarVenda(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_VENDA, sim, {
    perigo: "Pare: é golpe contra quem vende.",
    atencao: "Cuidado: confira o dinheiro no extrato antes de entregar.",
    ok: "Nenhum sinal de golpe. Entregue só com o dinheiro no extrato.",
  });
}
