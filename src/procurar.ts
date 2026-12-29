/**
 * Com 15 situações na tela inicial, quem tem pouca prática no celular rola e não acha. A busca
 * filtra os cartões pelo que a pessoa escreve ("empréstimo", "cartão", "inss"), sem acento e sem
 * diferença de maiúscula. Todas as palavras precisam aparecer no cartão.
 */
export function normalizar(t: string): string {
  return t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function combina(textoDoCartao: string, busca: string): boolean {
  const alvo = normalizar(textoDoCartao);
  return normalizar(busca)
    .split(/\s+/)
    .filter((p) => p.length > 1)
    .every((p) => alvo.includes(p));
}
