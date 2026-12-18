/**
 * Palavra-senha da família: uma combinação de duas palavras comuns, fácil de lembrar e
 * impossível de adivinhar por quem só viu as redes sociais. Se alguém pedir dinheiro em nome
 * da família (o "parente em apuro", o "troquei de número"), pergunte a palavra.
 * A palavra não é guardada em lugar nenhum: sai na tela e no cartão para imprimir.
 */

export const BICHOS = [
  "tatu", "capivara", "jabuti", "tucano", "sabiá", "quati", "lontra", "tamanduá", "jacaré", "arara",
  "pinguim", "girafa", "coruja", "tartaruga", "golfinho", "ouriço", "esquilo", "camelo", "beija-flor", "jaguatirica",
];
export const COISAS = [
  "goiaba", "pitanga", "caqui", "jabuticaba", "maracujá", "cajá", "pamonha", "cocada", "paçoca", "canjica",
  "guarda-chuva", "lanterna", "bússola", "ventilador", "chaleira", "violão", "pipa", "peteca", "bicicleta", "relógio",
];

/** `sorteio(n)` devolve um inteiro de 0 a n-1; padrão usa o gerador criptográfico do navegador. */
export function sortearPalavra(sorteio: (n: number) => number = sortear): string {
  return `${BICHOS[sorteio(BICHOS.length)]} ${COISAS[sorteio(COISAS.length)]}`;
}

function sortear(n: number): number {
  // descarta o resto para não favorecer nenhuma palavra
  const limite = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limite);
  return buf[0] % n;
}

/** Palavra que a pessoa digitou: tira espaços extras; recusa curta demais ou nome de gente comum. */
export function palavraValida(texto: string): string | null {
  const p = texto.trim().replace(/\s+/g, " ").toLowerCase();
  if (p.length < 6 || !/^[\p{L} -]+$/u.test(p)) return null;
  return p;
}

export const DICAS = [
  "Combine a palavra pessoalmente ou por ligação, nunca por mensagem.",
  "Quem pedir dinheiro em nome da família tem que dizer a palavra. Não diga a palavra por ele: pergunte.",
  "Não use nome de bicho de estimação, data ou apelido: isso aparece nas redes sociais.",
  "Se alguém errar ou enrolar, desligue e ligue para o número antigo da pessoa.",
];
