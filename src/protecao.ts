/**
 * "Proteja sua conta": 6 ajustes que diminuem o prejuízo mesmo quando o golpe acontece.
 * Feito para a família fazer junto, com o celular da pessoa mais velha na mão. O que foi feito
 * fica marcado só neste aparelho.
 *
 * Regras do Pix (Banco Central): limite noturno padrão de R$ 1.000 das 20h às 6h; pedido para
 * diminuir limite vale na hora, para aumentar leva de 24 a 48 horas.
 */

export interface Ajuste {
  id: string;
  titulo: string;
  como: string;
  porque: string;
}

export const AJUSTES: Ajuste[] = [
  {
    id: "limite-dia",
    titulo: "Baixar o limite do Pix para o que a pessoa usa",
    como: "No app do banco: Pix > Meus limites. Ponha o valor do maior Pix que costuma fazer.",
    porque: "Diminuir vale na hora; aumentar demora de 24 a 48 horas. Esse tempo atrapalha o golpista, que tem pressa.",
  },
  {
    id: "limite-noite",
    titulo: "Deixar o limite da noite bem baixo",
    como: "No mesmo lugar, ajuste o limite noturno (das 20h às 6h). O padrão é R$ 1.000; dá para pôr menos.",
    porque: "Muito golpe acontece à noite, quando a família está dormindo e não dá para perguntar.",
  },
  {
    id: "aviso",
    titulo: "Ligar o aviso de cada compra e transferência",
    como: "No app: Notificações. Ligue para Pix, compras e transferências.",
    porque: "Quanto antes perceber, maior a chance de devolução pelo MED do Pix.",
  },
  {
    id: "bloqueio",
    titulo: "Pôr senha ou digital no celular e no app",
    como: "Configurações do celular > Segurança. E no app do banco, ligue a entrada por digital ou rosto.",
    porque: "Celular roubado e destravado é conta aberta.",
  },
  {
    id: "remoto",
    titulo: "Combinar: nunca instalar app a pedido de alguém",
    como: "Se alguém pedir para instalar um app para 'ajudar', 'atualizar' ou 'proteger' a conta, é golpe. Desligue.",
    porque: "App de acesso remoto deixa o golpista mexer no celular como se fosse a pessoa.",
  },
  {
    id: "registrato",
    titulo: "Ver as contas e chaves Pix no nome da pessoa",
    como: "No Registrato do Banco Central, entrando com a conta gov.br. É de graça.",
    porque: "Mostra se abriram conta ou chave Pix com o CPF dela sem ela saber.",
  },
];

export function progresso(feitos: string[]): { feitos: number; total: number; texto: string } {
  const validos = new Set(feitos.filter((f) => AJUSTES.some((a) => a.id === f)));
  const n = validos.size;
  const total = AJUSTES.length;
  return { feitos: n, total, texto: n === total ? `Os ${total} ajustes feitos. Conta mais protegida!` : `${n} de ${total} ajustes feitos` };
}
