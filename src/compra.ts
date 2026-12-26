/**
 * "Antes de comprar": 7 perguntas sobre a loja online, respondidas antes de pagar.
 * Loja falsa aparece muito em datas de promoção (Black Friday, Natal, Dia das Mães): anúncio em rede
 * social, preço baixo demais e pagamento só por Pix. O Decreto 7.962/2013 obriga a loja online a
 * mostrar CNPJ e endereço no site.
 */

export type Nivel = "ok" | "atencao" | "perigo";

export interface PerguntaCompra {
  id: string;
  texto: string;
  nivel: Exclude<Nivel, "ok">; // gravidade quando a resposta é "sim"
  alerta: string;
}

export const PERGUNTAS_COMPRA: PerguntaCompra[] = [
  {
    id: "preco",
    texto: "O preço está bem abaixo do que se vê em outras lojas (perto da metade ou menos)?",
    nivel: "perigo",
    alerta: "Preço bom demais é a isca mais comum da loja falsa.",
  },
  {
    id: "pix_pessoa",
    texto: "O Pix ou o boleto sai no nome de uma pessoa, e não de uma empresa?",
    nivel: "perigo",
    alerta: "Loja de verdade recebe no nome da empresa. Pix para pessoa física é sinal de golpe.",
  },
  {
    id: "so_pix",
    texto: "A loja só aceita Pix ou boleto, sem cartão de crédito?",
    nivel: "atencao",
    alerta: "Sem cartão, não dá para contestar a compra se o produto não chegar.",
  },
  {
    id: "anuncio",
    texto: "Você achou a loja por anúncio em rede social ou por mensagem?",
    nivel: "atencao",
    alerta: "Muitos anúncios levam a cópias de lojas conhecidas.",
  },
  {
    id: "pressa",
    texto: "Tem contagem regressiva ou aviso de \"últimas unidades\" apressando você?",
    nivel: "atencao",
    alerta: "Pressa é para você não pesquisar antes de pagar.",
  },
  {
    id: "sem_cnpj",
    texto: "O site não mostra CNPJ e endereço da empresa?",
    nivel: "atencao",
    alerta: "A lei (Decreto 7.962/2013) obriga a loja online a mostrar CNPJ e endereço.",
  },
  {
    id: "so_whatsapp",
    texto: "O atendimento é só por WhatsApp ou mensagem direta?",
    nivel: "atencao",
    alerta: "Loja que não tem telefone nem e-mail some com facilidade.",
  },
];

export const PASSOS_COMPRA = [
  "Digite você mesmo o endereço da loja no navegador, em vez de clicar no anúncio.",
  "Procure o CNPJ do site na consulta de CNPJ da Receita Federal: veja se está ativo e se o nome bate.",
  "Pesquise a loja no Reclame Aqui e no consumidor.gov.br.",
  "Prefira cartão de crédito, de preferência o cartão virtual do app do banco: dá para contestar.",
];

export interface ResultadoCompra {
  nivel: Nivel;
  titulo: string;
  alertas: string[];
}

/**
 * Regra das perguntas de sim ou não: um sinal grave, ou 3 sinais de atenção juntos, já bastam para
 * dizer "não". Usada aqui e na tela de oferta de trabalho.
 */
export function avaliarSinais(perguntas: PerguntaCompra[], sim: string[], titulos: Record<Nivel, string>): ResultadoCompra {
  const marcadas = perguntas.filter((p) => sim.includes(p.id));
  const graves = marcadas.filter((p) => p.nivel === "perigo").length;
  const nivel: Nivel = graves > 0 || marcadas.length >= 3 ? "perigo" : marcadas.length ? "atencao" : "ok";
  return { nivel, titulo: titulos[nivel], alertas: marcadas.map((p) => p.alerta) };
}

export function avaliarCompra(sim: string[]): ResultadoCompra {
  return avaliarSinais(PERGUNTAS_COMPRA, sim, {
    perigo: "Não compre: tem cara de loja falsa.",
    atencao: "Cuidado: confira a loja antes de pagar.",
    ok: "Nenhum sinal de loja falsa. Mesmo assim, confira antes de pagar.",
  });
}
