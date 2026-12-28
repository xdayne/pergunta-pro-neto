/**
 * "Conheci alguém pela internet": golpe do amor (romance). O golpista cria um perfil com fotos de outra
 * pessoa, conquista a confiança por semanas e então pede dinheiro para uma emergência, uma passagem ou
 * uma "taxa" de presente parado na alfândega. Variantes: chamar para investir junto e chantagear com
 * fotos íntimas (sextorsão). Quem cai costuma ter vergonha de contar, e o golpe vive desse segredo.
 */
import { avaliarSinais, type PerguntaCompra, type ResultadoCompra } from "./compra.js";

export const PERGUNTAS_AMOR: PerguntaCompra[] = [
  {
    id: "dinheiro",
    texto: "Pediu dinheiro, Pix ou empréstimo (passagem, hospital, conta bloqueada, emergência)?",
    nivel: "perigo",
    alerta: "Pedir dinheiro sem nunca ter encontrado você pessoalmente é o sinal mais forte do golpe do amor.",
  },
  {
    id: "presente",
    texto: "Disse que mandou presente ou dinheiro do exterior e que você precisa pagar uma taxa para liberar?",
    nivel: "perigo",
    alerta: "Não existe presente parado na alfândega esperando o seu Pix. É golpe.",
  },
  {
    id: "investir",
    texto: "Chamou você para investir junto (criptomoeda, aplicação, \"oportunidade\")?",
    nivel: "perigo",
    alerta: "Namoro que vira convite para investir é um golpe conhecido: o dinheiro some.",
  },
  {
    id: "fotos",
    texto: "Pediu fotos íntimas ou ameaça mostrar fotos suas?",
    nivel: "perigo",
    alerta: "Fotos íntimas viram chantagem. Se já há ameaça, não pague: guarde as mensagens e registre ocorrência.",
  },
  {
    id: "video",
    texto: "Nunca aceita chamada de vídeo, ou a câmera está \"sempre quebrada\"?",
    nivel: "atencao",
    alerta: "Quem foge do vídeo pode estar usando fotos de outra pessoa.",
  },
  {
    id: "longe",
    texto: "Diz que mora fora ou trabalha longe (militar, plataforma de petróleo, médico em missão)?",
    nivel: "atencao",
    alerta: "Morar longe é a desculpa perfeita para nunca encontrar.",
  },
  {
    id: "rapido",
    texto: "Declarou amor em poucas semanas, sem vocês nunca terem se encontrado?",
    nivel: "atencao",
    alerta: "Pressa no amor é parte do roteiro do golpe.",
  },
  {
    id: "segredo",
    texto: "Pediu para não contar para a família ou os amigos?",
    nivel: "atencao",
    alerta: "Golpe vive do segredo. Quem gosta de você não pede isso.",
  },
];

export const PASSOS_AMOR = [
  "Procure as fotos do perfil na busca por imagem do Google (Google Lens) ou do Bing: golpistas usam fotos de outras pessoas.",
  "Não mande dinheiro, Pix, cartão-presente nem fotos íntimas para quem você não conhece pessoalmente.",
  "Conte para alguém de confiança. Não é vergonha: esse golpe é feito por quadrilhas e pega muita gente.",
  "Se estão chantageando você com fotos, não pague: guarde as mensagens e registre boletim de ocorrência, que pode ser feito pela delegacia on-line do seu estado.",
  "Se já mandou dinheiro, abra a tela \"Caí num golpe\" e peça a devolução pelo MED do Pix logo.",
];

export function avaliarAmor(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_AMOR, sim, {
    perigo: "Pare: tem cara de golpe do amor.",
    atencao: "Cuidado: confira quem é essa pessoa antes de seguir.",
    ok: "Nenhum sinal de golpe. Mesmo assim, não mande dinheiro antes de conhecer pessoalmente.",
  });
}
