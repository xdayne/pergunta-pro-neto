/**
 * "Pediram para instalar um app?": golpe da central falsa e do falso suporte.
 * O golpista liga dizendo ser do banco e pede para instalar um app de "segurança" ou "atualização".
 * Na verdade é um app de acesso remoto, ou um app falso que pede a permissão de Acessibilidade do
 * Android e passa a ler a tela e tocar sozinho. Banco não pede para instalar nada por telefone.
 */

export interface PerguntaApp {
  id: string;
  texto: string;
  alerta: string;
}

export const PERGUNTAS_APP: PerguntaApp[] = [
  {
    id: "pediram",
    texto: "Alguém pediu para você instalar (por ligação, mensagem ou e-mail)?",
    alerta: "Banco, INSS e loja não pedem para instalar app por telefone ou mensagem.",
  },
  {
    id: "na_linha",
    texto: "A pessoa está na linha esperando você instalar?",
    alerta: "Ficar na linha guiando a instalação é o jeito do golpista controlar o que você faz.",
  },
  {
    id: "fora_da_loja",
    texto: "O app vem por um link ou arquivo, e não da Play Store ou da App Store?",
    alerta: "App de fora da loja oficial não passa por nenhuma checagem.",
  },
  {
    id: "acessibilidade",
    texto: "O app pede para ligar \"Acessibilidade\" ou \"Aparecer sobre outros apps\"?",
    alerta: "Com Acessibilidade ligada, o app lê a tela e toca sozinho, até dentro do app do banco.",
  },
  {
    id: "tela",
    texto: "Ele pede para compartilhar ou ver a sua tela?",
    alerta: "Quem vê a sua tela vê senha, código e saldo.",
  },
];

/** Apps de acesso remoto usados em golpes. São legítimos para suporte de empresa, mas nunca a pedido de quem liga. */
export const ACESSO_REMOTO = [
  "anydesk",
  "teamviewer",
  "quicksupport",
  "rustdesk",
  "airdroid",
  "supremo",
  "screenconnect",
  "remote desktop",
  "area de trabalho remota",
  "ultraviewer",
  "splashtop",
];

const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function eAcessoRemoto(nome: string): boolean {
  const n = normalizar(nome).replace(/\s+/g, " ");
  return n.trim().length > 0 && ACESSO_REMOTO.some((a) => n.includes(a));
}

export const SE_JA_INSTALOU = [
  "Desligue o wi-fi e os dados do celular agora.",
  "Desinstale o app. Se não deixar, desligue a Acessibilidade dele em Configurações.",
  "De outro telefone, ligue para o banco pelo número que está atrás do cartão.",
  "Troque a senha do banco e do e-mail depois que o app sair.",
];

export interface ResultadoApp {
  golpe: boolean;
  titulo: string;
  alertas: string[];
}

export function avaliarApp(sim: string[], nome = ""): ResultadoApp {
  const alertas = PERGUNTAS_APP.filter((p) => sim.includes(p.id)).map((p) => p.alerta);
  if (eAcessoRemoto(nome)) alertas.unshift(`"${nome.trim()}" é um app de acesso remoto: deixa outra pessoa mexer no seu celular.`);
  const golpe = alertas.length > 0;
  return {
    golpe,
    titulo: golpe ? "Não instale. Desligue a ligação." : "Nenhum sinal de golpe. Instale só pela loja oficial.",
    alertas,
  };
}
