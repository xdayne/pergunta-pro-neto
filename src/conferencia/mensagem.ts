/**
 * Sinais de golpe na mensagem que veio junto com a cobrança (SMS, WhatsApp, e-mail).
 * Regras simples e explicáveis, sem IA e sem nada sair do celular: cada sinal encontrado
 * vira um alerta em português claro dizendo por que ele é suspeito.
 */
import type { Alerta } from "./alertas.js";

interface Sinal {
  titulo: string; // nome curto, para a cartilha
  exemplo: string; // mensagem típica, para a cartilha e para os testes
  padrao: RegExp;
  mensagem: string;
}

const SINAIS: Sinal[] = [
  {
    titulo: "Diz que trocou de número",
    exemplo: "Oi mãe, troquei de número, salva esse aqui.",
    padrao: /troquei de (numero|celular|whats)|mudei de numero|numero novo|esse e meu (novo )?numero|meu celular (quebrou|caiu)/,
    mensagem: "Diz que trocou de número. É o golpe mais comum no WhatsApp: ligue para o número antigo antes.",
  },
  {
    titulo: "Ameaça cortar ou sujar o nome",
    exemplo: "Sua luz será cortada hoje se não pagar a conta em atraso.",
    padrao: /(sera|vai ser|foi) (bloquead|suspens|cancelad|cortad|desligad)|negativad|protesto|nome sujo|\bspc\b|serasa|acao judicial|mandado/,
    mensagem: "Ameaça bloquear, cortar, cancelar ou sujar o nome. Golpista assusta para a pessoa pagar sem pensar.",
  },
  {
    titulo: "Tem pressa demais",
    exemplo: "Pague ainda hoje, é o último dia para evitar a multa.",
    padrao: /urgente|imediatamente|ultimo dia|so hoje|ainda hoje|em ate (24|48) ?h|prazo final|agora mesmo|o quanto antes/,
    mensagem: "Pressa demais. Empresa séria dá prazo; golpista diz que é para agora.",
  },
  {
    titulo: "Pede senha ou código",
    exemplo: "Informe o código de verificação que chegou no seu celular.",
    padrao: /\bsenha\b|codigo (de verificacao|de seguranca|que (chegou|recebeu|enviamos))|\btoken\b|atualiz\w* (seus |o )?(dados|cadastro)|confirm\w* (seus )?dados/,
    mensagem: "Pede senha, código ou dados. Banco e empresa nunca pedem isso por mensagem.",
  },
  {
    titulo: "Cobra taxa para liberar dinheiro",
    exemplo: "Você foi sorteado! Pague a taxa de liberação de R$ 49,90.",
    padrao: /taxa (de )?(liberacao|saque|desbloqueio|cartorio|transferencia)|pag\w* (uma )?taxa|liberar (o |seu )?(premio|emprestimo|valor|saque|dinheiro)|voce (foi sorteado|ganhou)|premio/,
    mensagem: "Pede uma taxa para liberar prêmio, empréstimo ou dinheiro. Ninguém cobra para você receber.",
  },
  {
    titulo: "Manda link encurtado",
    exemplo: "Regularize seu CPF: bit.ly/cpf-regular",
    padrao: /bit\.ly|tinyurl|cutt\.ly|is\.gd|encurtador|\bt\.co\/|shorturl|rebrand\.ly/,
    mensagem: "Tem link encurtado, que esconde para onde leva. Não clique: entre pelo app oficial.",
  },
  {
    titulo: "Fala em central de segurança",
    exemplo: "Aqui é da central de segurança do banco: detectamos uma compra suspeita.",
    padrao: /central de seguranca|setor de (seguranca|fraude)|funcionario do banco|compra suspeita|transacao suspeita|conta (de )?seguranca/,
    mensagem: "Fala em \"central de segurança\" ou compra suspeita. O banco não pede Pix para proteger sua conta.",
  },
  {
    titulo: "Pede segredo",
    exemplo: "Não conta pra ninguém, depois eu explico.",
    padrao: /nao (conta|fala|fale|comenta) (pra|para) ninguem|segredo|so entre (a gente|nos)/,
    mensagem: "Pede segredo. Golpista quer afastar a família, que é quem percebe o golpe.",
  },
];

export const MAX_MENSAGEM = 600;

/** A mesma lista que o app usa, para a cartilha impressa. */
export const SINAIS_CARTILHA: ReadonlyArray<Pick<Sinal, "titulo" | "exemplo" | "mensagem">> = SINAIS.map(
  ({ titulo, exemplo, mensagem }) => ({ titulo, exemplo, mensagem }),
);

const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function sinaisDeGolpe(texto: string): Alerta[] {
  const t = normalizar(texto.slice(0, MAX_MENSAGEM));
  if (!t.trim()) return [];
  const achados = SINAIS.filter((s) => s.padrao.test(t)).map((s) => s.mensagem);
  // dois sinais juntos já são o retrato de um golpe; um só pede atenção
  const nivel = achados.length >= 2 ? "perigo" : "atencao";
  return achados.map((mensagem) => ({ nivel, mensagem }));
}
