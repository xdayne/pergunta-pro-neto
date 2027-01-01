/**
 * Golpe da falsa central do banco: alguém liga ou manda mensagem como "segurança do banco",
 * diz que há uma compra suspeita e, com dados vazados (nome, CPF, fim do cartão) para parecer
 * verdade, pede o código do SMS, a senha, um app para "proteger" a conta ou um Pix para uma
 * "conta segura". Banco nenhum pede nada disso. O jeito seguro é desligar e ligar você mesmo
 * para o número do verso do cartão.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_CENTRAL: PerguntaCompra[] = [
  {
    id: "ligou",
    texto: "Alguém ligou ou mandou mensagem dizendo ser do banco, da \"segurança\" ou da \"central de fraudes\"?",
    nivel: "atencao",
    alerta: "Quem ligou pode não ser o banco, mesmo com o nome do banco na tela: o número pode ser disfarçado.",
  },
  {
    id: "codigo",
    texto: "Pediram um código que chegou por SMS ou WhatsApp, ou a sua senha?",
    nivel: "perigo",
    alerta: "Banco nunca pede senha nem código. Com ele, o golpista entra na sua conta.",
  },
  {
    id: "conta-segura",
    texto: "Pediram para passar dinheiro para uma \"conta segura\" ou fazer um Pix para \"cancelar\" uma compra?",
    nivel: "perigo",
    alerta: "Não existe conta segura. Todo Pix assim vai direto para o golpista.",
  },
  {
    id: "app",
    texto: "Pediram para instalar um app ou abrir um link para \"proteger\" a conta?",
    nivel: "perigo",
    alerta: "Esse app deixa o golpista mexer no seu celular de longe. Não instale.",
  },
  {
    id: "segredo",
    texto: "Pediram para não desligar, não contar para ninguém ou ir até o caixa eletrônico?",
    nivel: "perigo",
    alerta: "Pedir segredo e pressa é o jeito de o golpista não deixar você pensar.",
  },
  {
    id: "dados",
    texto: "A pessoa sabia seu nome, CPF ou os últimos números do cartão?",
    nivel: "atencao",
    alerta: "Esses dados vazam e são vendidos. Saber seu CPF não prova que é o banco.",
  },
];

export const PASSOS_CENTRAL = [
  "Desligue. Não precisa ser educado com quem pede código ou senha.",
  "Ligue você mesmo para o número do verso do cartão, de outro telefone ou depois de alguns minutos.",
  "Nunca passe código do SMS, senha ou foto do cartão, nem para \"confirmar\".",
  "Já passou o código ou fez Pix? Ligue para o banco agora e veja a tela \"Já caí num golpe\".",
];

export function avaliarCentral(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_CENTRAL, sim, {
    perigo: "Pare: é o golpe da falsa central do banco.",
    atencao: "Cuidado: desligue e ligue você para o banco.",
    ok: "Sem sinal de golpe nas respostas. Se alguém ligar dizendo ser do banco, desligue e ligue você.",
  });
}
