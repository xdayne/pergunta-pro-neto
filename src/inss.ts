/**
 * "Ligaram ou mandaram mensagem do INSS": golpe com aposentados e pensionistas.
 * Os mais comuns: cobrar taxa para liberar "dinheiro atrasado" ou revisão, link falso de prova de
 * vida, pedido da senha do gov.br, empréstimo consignado que a pessoa não pediu e desconto de
 * associação que ela nunca autorizou. O INSS não liga pedindo dados nem pagamento: tudo se confere
 * no Meu INSS ou no 135.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_INSS: PerguntaCompra[] = [
  {
    id: "taxa",
    texto: "Pediram pagamento para liberar dinheiro atrasado, revisão ou aumento do benefício?",
    nivel: "perigo",
    alerta: "O INSS não cobra para pagar o que é seu. Nenhum advogado de verdade pede Pix por telefone.",
  },
  {
    id: "senha",
    texto: "Pediram a senha do gov.br, a senha do banco ou um código que chegou por SMS?",
    nivel: "perigo",
    alerta: "Com a senha do gov.br dá para pedir empréstimo e mudar a conta do benefício no seu nome.",
  },
  {
    id: "prova",
    texto: "Mandaram link para fazer prova de vida ou atualizar o cadastro?",
    nivel: "perigo",
    alerta: "Prova de vida não se faz por link de mensagem. O próprio INSS avisa pelo Meu INSS ou pelo banco.",
  },
  {
    id: "dinheiro",
    texto: "Caiu dinheiro na sua conta sem você pedir e agora querem que devolva por Pix?",
    nivel: "perigo",
    alerta: "Pode ser um empréstimo feito no seu nome. Não devolva por Pix: vá ao seu banco.",
  },
  {
    id: "dizer_inss",
    texto: "Quem ligou ou escreveu disse ser do INSS, do governo ou de um advogado do INSS?",
    nivel: "atencao",
    alerta: "O INSS não liga pedindo dados nem pagamento.",
  },
  {
    id: "corte",
    texto: "Disseram que o benefício vai ser cortado se você não fizer algo hoje?",
    nivel: "atencao",
    alerta: "Pressa é a arma do golpe. Desligue e confira no Meu INSS.",
  },
  {
    id: "desconto",
    texto: "Apareceu no benefício um desconto que você não reconhece?",
    nivel: "atencao",
    alerta: "Veja no extrato do Meu INSS de onde vem e conteste o que você não autorizou.",
  },
];

export const PASSOS_INSS = [
  "Confira tudo no aplicativo ou site Meu INSS, ou ligue 135. Nunca pelo número que ligou para você.",
  "Olhe o extrato de pagamento no Meu INSS: desconto de associação ou empréstimo que você não pediu pode ser contestado lá ou no 135.",
  "Se não pretende fazer empréstimo consignado, peça no Meu INSS o bloqueio do benefício para empréstimo.",
  "Não passe a senha do gov.br a ninguém. Se já passou, troque agora e ative a verificação em duas etapas.",
  "Se já pagou ou passou a senha, abra a tela \"Caí num golpe\".",
];

export function avaliarInss(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_INSS, sim, {
    perigo: "Pare: tem cara de golpe.",
    atencao: "Cuidado: confira no Meu INSS antes de fazer qualquer coisa.",
    ok: "Nenhum sinal de golpe. Na dúvida, confira no Meu INSS ou no 135.",
  });
}
