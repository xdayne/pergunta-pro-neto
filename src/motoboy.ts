/**
 * "Ligaram do banco dizendo que meu cartão foi clonado": golpe do motoboy. A falsa central diz que o
 * cartão foi usado numa compra estranha, pede a senha "para cancelar" e manda um motoboy buscar o
 * cartão, às vezes cortado ao meio (o chip continua valendo). Uma variante segura a linha: a vítima
 * desliga, liga para o número do verso do cartão e cai de novo no golpista.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_MOTOBOY: PerguntaCompra[] = [
  {
    id: "buscar",
    texto: "Disseram que vão mandar alguém (motoboy, funcionário, portador) buscar o cartão na sua casa?",
    nivel: "perigo",
    alerta: "Banco nunca manda buscar cartão em casa.",
  },
  {
    id: "senha",
    texto: "Pediram para falar ou digitar a senha do cartão no telefone?",
    nivel: "perigo",
    alerta: "Banco nunca pede a senha, nem para cancelar compra.",
  },
  {
    id: "cortar",
    texto: "Pediram para cortar o cartão e entregar num envelope?",
    nivel: "perigo",
    alerta: "Cortado, o chip ainda funciona: é exatamente o que o golpista quer.",
  },
  {
    id: "linha",
    texto: "Mandaram ligar para o número do verso do cartão, mas pelo mesmo telefone, logo em seguida?",
    nivel: "perigo",
    alerta: "A linha pode continuar presa na ligação do golpista. Ligue de outro telefone.",
  },
  {
    id: "clonado",
    texto: "A ligação diz que o cartão foi clonado ou usado numa compra que você não fez?",
    nivel: "atencao",
    alerta: "É assim que o golpe começa. Confira no app do banco, não na ligação.",
  },
  {
    id: "pressa",
    texto: "Disseram que é urgente e que você não deve contar para ninguém?",
    nivel: "atencao",
    alerta: "Pressa e segredo são as armas do golpe.",
  },
];

export const PASSOS_MOTOBOY = [
  "Desligue. Confira as compras no app do banco ou ligue para o banco de outro telefone, pelo número do verso do cartão.",
  "Banco não busca cartão, não pede senha e não pede para cortar o cartão.",
  "Já entregou o cartão ou falou a senha? Bloqueie agora pelo app ou pela central do banco e registre boletim de ocorrência.",
  "Combine com a família a palavra-senha: quem liga em nome de alguém precisa saber dizer.",
];

export function avaliarMotoboy(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_MOTOBOY, sim, {
    perigo: "Pare: é o golpe do motoboy.",
    atencao: "Cuidado: confira no app do banco antes de qualquer coisa.",
    ok: "Nenhum sinal de golpe. Na dúvida, desligue e ligue você para o banco.",
  });
}
