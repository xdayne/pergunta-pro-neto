// Copiado de github.com/xdayne/confere-pix (MIT). Mantenha em sincronia.
export type TipoChave = "cpf" | "cnpj" | "email" | "telefone" | "aleatoria" | "desconhecida";

function dvCpfOk(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const calc = (len: number) => {
    let s = 0;
    for (let i = 0; i < len; i++) s += Number(cpf[i]) * (len + 1 - i);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(cpf[9]) && calc(10) === Number(cpf[10]);
}

/** Valida CNPJ numérico ou alfanumérico (vigente desde 07/2026). */
export function dvCnpjOk(cnpj: string): boolean {
  const c = cnpj.toUpperCase();
  if (!/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(\d)\1{13}$/.test(c)) return false;
  const val = (ch: string) => ch.charCodeAt(0) - 48;
  const calc = (len: number) => {
    const pesos = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let s = 0;
    for (let i = 0; i < len; i++) s += val(c[i]) * pesos[i];
    const r = s % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(c[12]) && calc(13) === Number(c[13]);
}

export function tipoDeChave(chave: string): TipoChave {
  const k = chave.trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k)) return "aleatoria";
  if (/^\+55\d{10,11}$/.test(k)) return "telefone";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k)) return "email";
  if (/^\d{11}$/.test(k) && dvCpfOk(k)) return "cpf";
  if (/^[0-9A-Z]{12}\d{2}$/i.test(k) && dvCnpjOk(k)) return "cnpj";
  return "desconhecida";
}

export const descricaoTipoChave: Record<TipoChave, string> = {
  cpf: "CPF (pessoa física)",
  cnpj: "CNPJ (empresa)",
  email: "e-mail",
  telefone: "telefone celular",
  aleatoria: "chave aleatória",
  desconhecida: "formato desconhecido",
};
