/**
 * Golpe do falso leilão: site com nome parecido com o de um leiloeiro de verdade anuncia carro,
 * moto ou eletrodoméstico "de leilão" muito abaixo do preço, com fotos copiadas. Pede Pix ou
 * boleto para pessoa física ou empresa sem relação com o leiloeiro, não deixa visitar o bem e
 * apressa: "o lote fecha hoje". Leiloeiro de verdade tem matrícula na Junta Comercial do estado
 * (em SP, na JUCESP), e o pagamento vai para a conta dele, com edital e nota.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_LEILAO: PerguntaCompra[] = [
  {
    id: "preco",
    texto: "O carro, a moto ou o produto está muito mais barato que no mercado, tipo metade do preço?",
    nivel: "atencao",
    alerta: "Preço bom demais é a isca. Em leilão de verdade também há disputa, taxa do leiloeiro e despesas.",
  },
  {
    id: "conta",
    texto: "O pagamento vai para uma pessoa ou empresa que não é o leiloeiro nem o banco que vende?",
    nivel: "perigo",
    alerta: "Leiloeiro de verdade recebe na conta dele, com o nome dele. Conta de terceiro é golpe.",
  },
  {
    id: "matricula",
    texto: "Você não achou o nome do leiloeiro e a matrícula na Junta Comercial (em SP, a JUCESP)?",
    nivel: "perigo",
    alerta: "Todo leiloeiro oficial tem matrícula pública na Junta Comercial do estado. Sem ela, não pague.",
  },
  {
    id: "visita",
    texto: "Não deixam ver o bem pessoalmente, nem mandam o edital com as regras do leilão?",
    nivel: "perigo",
    alerta: "Leilão sério publica edital e marca dia de visitação. Sem isso, não há o que comprar.",
  },
  {
    id: "pressa",
    texto: "Disseram que o lote fecha hoje ou que outro comprador vai levar se você não pagar já?",
    nivel: "atencao",
    alerta: "Pressa é para você não conferir. Um dia a mais não faz você perder um negócio de verdade.",
  },
  {
    id: "contato",
    texto: "O atendimento é só por WhatsApp, e o site foi achado por anúncio em rede social?",
    nivel: "atencao",
    alerta: "Sites falsos de leilão aparecem em anúncio pago e copiam o nome de leiloeiros reais.",
  },
];

export const PASSOS_LEILAO = [
  "Não pague nada ainda. Um leilão de verdade continua lá amanhã.",
  "Procure o nome do leiloeiro na lista de leiloeiros da Junta Comercial do seu estado (em SP, no site da JUCESP) e confira se o site é o mesmo.",
  "Confira se a conta do Pix ou do boleto está no nome do leiloeiro. Se for outra pessoa ou empresa, é golpe.",
  "Peça o edital e vá à visitação. Carro de leilão também tem placa: consulte débitos e restrições no Detran.",
  "Já pagou? Ligue para o seu banco agora, peça o MED do Pix e faça boletim de ocorrência pela internet.",
];

export function avaliarLeilao(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_LEILAO, sim, {
    perigo: "Pare: tem jeito de falso leilão.",
    atencao: "Cuidado: confira o leiloeiro antes de pagar.",
    ok: "Sem sinal de golpe nas respostas. Mesmo assim, confira a matrícula do leiloeiro antes de pagar.",
  });
}
