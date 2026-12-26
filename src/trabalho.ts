/**
 * "Oferta de trabalho ou renda extra": golpe da tarefa paga e do falso emprego.
 * Começa com pequenos pagamentos por curtir vídeos ou avaliar produtos; depois pede um depósito
 * para "liberar" tarefas maiores, e o dinheiro some. No falso emprego, cobram taxa de curso, exame
 * ou uniforme. Empresa séria não cobra para contratar.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_TRABALHO: PerguntaCompra[] = [
  {
    id: "pagar",
    texto: "Pediram para pagar algo para começar (taxa, curso, exame, kit ou uniforme)?",
    nivel: "perigo",
    alerta: "Empresa séria não cobra para contratar.",
  },
  {
    id: "tarefa",
    texto: "O trabalho é curtir vídeos, seguir perfis ou avaliar produtos em troca de dinheiro?",
    nivel: "perigo",
    alerta: "É o golpe da tarefa: os primeiros pagamentos são pequenos para ganhar a sua confiança.",
  },
  {
    id: "depositar",
    texto: "Pediram para depositar um valor para receber mais de volta ou \"liberar\" seus ganhos?",
    nivel: "perigo",
    alerta: "Depositar para liberar ganho é sempre golpe. O dinheiro não volta.",
  },
  {
    id: "dados",
    texto: "Pediram senha, código do banco ou foto do documento antes de qualquer entrevista?",
    nivel: "perigo",
    alerta: "Com isso dá para abrir conta e fazer empréstimo no seu nome.",
  },
  {
    id: "desconhecido",
    texto: "A oferta chegou por WhatsApp ou Telegram, de um número que você não conhece?",
    nivel: "atencao",
    alerta: "Recrutador de verdade raramente chama do nada por mensagem.",
  },
  {
    id: "facil",
    texto: "Promete muito dinheiro por pouco tempo, sem experiência nem entrevista?",
    nivel: "atencao",
    alerta: "Ganho alto e fácil é a isca.",
  },
  {
    id: "sem_empresa",
    texto: "Você não acha a empresa nem a vaga no site oficial dela?",
    nivel: "atencao",
    alerta: "Vaga que só existe na conversa costuma ser falsa.",
  },
];

export const PASSOS_TRABALHO = [
  "Procure a vaga no site oficial da empresa ou no Emprega Brasil (gov.br).",
  "Não pague nada para começar, nem \"só a taxa\".",
  "Não mande senha, código que chegou por SMS ou foto do documento por mensagem.",
  "Se já pagou, abra a tela \"Caí num golpe\" e peça a devolução pelo MED do Pix logo.",
];

export function avaliarTrabalho(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_TRABALHO, sim, {
    perigo: "Não aceite: tem cara de golpe.",
    atencao: "Cuidado: confira a empresa antes de seguir.",
    ok: "Nenhum sinal de golpe. Mesmo assim, não pague nada para começar.",
  });
}
