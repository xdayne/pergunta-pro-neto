/**
 * "Te mandei um Pix por engano, pode devolver?" Às vezes o dinheiro caiu mesmo, mas vem de golpe
 * (conta de vítima) ou o golpista pede a devolução para outra chave e depois ainda contesta o Pix
 * original pelo MED: você fica sem os dois. Outras vezes o "comprovante" é falso e nada caiu.
 * O jeito seguro é usar o botão "Devolver" do próprio Pix recebido, no app do banco: o dinheiro
 * volta para a mesma conta de onde saiu, e o banco registra a devolução.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_ENGANO: PerguntaCompra[] = [
  {
    id: "nao-caiu",
    texto: "O dinheiro não aparece no extrato do seu banco, só no print que a pessoa mandou?",
    nivel: "perigo",
    alerta: "Se não caiu no extrato, não houve Pix. O print é falso.",
  },
  {
    id: "outra-chave",
    texto: "A pessoa pede para você devolver para outra chave ou outra pessoa?",
    nivel: "perigo",
    alerta: "Devolva só pelo botão \"Devolver\" do Pix recebido. Para outra chave, você pode perder o dinheiro duas vezes.",
  },
  {
    id: "pressa",
    texto: "Está com pressa, insistindo, ligando várias vezes ou fazendo ameaça?",
    nivel: "atencao",
    alerta: "Pressão é sinal de golpe. Quem errou de verdade espera o banco.",
  },
  {
    id: "desconhecido",
    texto: "Você não conhece quem diz que mandou o dinheiro?",
    nivel: "atencao",
    alerta: "Pode ser dinheiro de outra vítima passando pela sua conta.",
  },
  {
    id: "link",
    texto: "Mandaram link, app ou código para você \"fazer a devolução\"?",
    nivel: "perigo",
    alerta: "Não precisa de link nem de app: a devolução é feita no app do seu banco.",
  },
];

export const PASSOS_ENGANO = [
  "Confira no extrato do seu banco se o dinheiro caiu de verdade.",
  "Caiu? Abra esse Pix no app do banco e use o botão \"Devolver\": volta para a mesma conta de onde saiu.",
  "Não faça um Pix novo para outra chave, nem que a pessoa insista.",
  "Na dúvida, ligue para o seu banco pelo número do cartão e conte o que aconteceu.",
];

export function avaliarEngano(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_ENGANO, sim, {
    perigo: "Pare: é o golpe do Pix por engano.",
    atencao: "Cuidado: devolva só pelo botão \"Devolver\", no app do banco.",
    ok: "Pode ser engano de verdade. Mesmo assim, devolva só pelo botão \"Devolver\" do Pix recebido.",
  });
}
