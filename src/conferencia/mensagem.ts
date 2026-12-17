/**
 * Sinais de golpe na mensagem que veio junto com a cobrança (SMS, WhatsApp, e-mail).
 * Regras simples e explicáveis, sem IA e sem nada sair do celular: cada sinal encontrado
 * vira um alerta em português claro dizendo por que ele é suspeito.
 */
import type { Alerta } from "./alertas.js";

interface Sinal {
  padrao: RegExp;
  mensagem: string;
}

const SINAIS: Sinal[] = [
  {
    padrao: /troquei de (numero|celular|whats)|mudei de numero|numero novo|esse e meu (novo )?numero|meu celular (quebrou|caiu)/,
    mensagem: "Diz que trocou de número. É o golpe mais comum no WhatsApp: ligue para o número antigo antes.",
  },
  {
    padrao: /(sera|vai ser|foi) (bloquead|suspens|cancelad|cortad|desligad)|negativad|protesto|nome sujo|\bspc\b|serasa|acao judicial|mandado/,
    mensagem: "Ameaça bloquear, cortar, cancelar ou sujar o nome. Golpista assusta para a pessoa pagar sem pensar.",
  },
  {
    padrao: /urgente|imediatamente|ultimo dia|so hoje|ainda hoje|em ate (24|48) ?h|prazo final|agora mesmo|o quanto antes/,
    mensagem: "Pressa demais. Empresa séria dá prazo; golpista diz que é para agora.",
  },
  {
    padrao: /\bsenha\b|codigo (de verificacao|de seguranca|que (chegou|recebeu|enviamos))|\btoken\b|atualiz\w* (seus |o )?(dados|cadastro)|confirm\w* (seus )?dados/,
    mensagem: "Pede senha, código ou dados. Banco e empresa nunca pedem isso por mensagem.",
  },
  {
    padrao: /taxa (de )?(liberacao|saque|desbloqueio|cartorio|transferencia)|pag\w* (uma )?taxa|liberar (o |seu )?(premio|emprestimo|valor|saque|dinheiro)|voce (foi sorteado|ganhou)|premio/,
    mensagem: "Pede uma taxa para liberar prêmio, empréstimo ou dinheiro. Ninguém cobra para você receber.",
  },
  {
    padrao: /bit\.ly|tinyurl|cutt\.ly|is\.gd|encurtador|\bt\.co\/|shorturl|rebrand\.ly/,
    mensagem: "Tem link encurtado, que esconde para onde leva. Não clique: entre pelo app oficial.",
  },
  {
    padrao: /central de seguranca|setor de (seguranca|fraude)|funcionario do banco|compra suspeita|transacao suspeita|conta (de )?seguranca/,
    mensagem: "Fala em \"central de segurança\" ou compra suspeita. O banco não pede Pix para proteger sua conta.",
  },
  {
    padrao: /nao (conta|fala|fale|comenta) (pra|para) ninguem|segredo|so entre (a gente|nos)/,
    mensagem: "Pede segredo. Golpista quer afastar a família, que é quem percebe o golpe.",
  },
];

export const MAX_MENSAGEM = 600;

const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function sinaisDeGolpe(texto: string): Alerta[] {
  const t = normalizar(texto.slice(0, MAX_MENSAGEM));
  if (!t.trim()) return [];
  const achados = SINAIS.filter((s) => s.padrao.test(t)).map((s) => s.mensagem);
  // dois sinais juntos já são o retrato de um golpe; um só pede atenção
  const nivel = achados.length >= 2 ? "perigo" : "atencao";
  return achados.map((mensagem) => ({ nivel, mensagem }));
}
