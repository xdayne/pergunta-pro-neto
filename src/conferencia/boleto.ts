// Copiado de github.com/xdayne/confere-pix (MIT). Mantenha em sincronia.
import { bancos } from "./bancos.js";
import type { Alerta } from "./alertas.js";

export function mod10(num: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = num.length - 1; i >= 0; i--) {
    let p = Number(num[i]) * peso;
    if (p > 9) p = Math.floor(p / 10) + (p % 10);
    soma += p;
    peso = peso === 2 ? 1 : 2;
  }
  return (10 - (soma % 10)) % 10;
}

function soma11(num: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = num.length - 1; i >= 0; i--) {
    soma += Number(num[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  return soma % 11;
}

/** DV geral do boleto bancário (resultado 0, 10 ou 11 vira 1). */
export function mod11Bancario(num: string): number {
  const dv = 11 - soma11(num);
  return dv === 0 || dv === 10 || dv === 11 ? 1 : dv;
}

/** DV de arrecadação/convênios (resto 0 ou 1 vira 0). */
export function mod11Arrecadacao(num: string): number {
  const r = soma11(num);
  return r === 0 || r === 1 ? 0 : 11 - r;
}

const DIA = 86_400_000;
const BASE_1997 = Date.UTC(1997, 9, 7);
const BASE_2025 = Date.UTC(2025, 1, 22); // fator 1000 após o reinício de 22/02/2025

/**
 * Converte o fator de vencimento em data. O fator chegou a 9999 em 21/02/2025
 * e recomeçou em 1000, então escolhemos o ciclo mais próximo da data de referência.
 */
export function dataDoFator(fator: number, referencia = new Date()): Date | undefined {
  if (fator === 0) return undefined;
  const a = BASE_1997 + fator * DIA;
  const b = BASE_2025 + (fator - 1000) * DIA;
  const ref = referencia.getTime();
  return new Date(Math.abs(a - ref) <= Math.abs(b - ref) ? a : b);
}

export interface Boleto {
  tipo: "bancario" | "arrecadacao";
  codigoDeBarras: string;
  valido: boolean;
  valor?: number;
  vencimento?: Date;
  banco?: { codigo: string; nome?: string };
  segmento?: string;
  alertas: Alerta[];
}

const segmentos: Record<string, string> = {
  "1": "Prefeituras", "2": "Saneamento", "3": "Energia elétrica e gás", "4": "Telecomunicações",
  "5": "Órgãos governamentais", "6": "Carnês e assemelhados", "7": "Multas de trânsito", "9": "Uso exclusivo do banco",
};

export function soDigitos(t: string): string {
  return t.replace(/\D/g, "");
}

export function ehBoleto(t: string): boolean {
  const d = soDigitos(t);
  return [44, 47, 48].includes(d.length) && !/[a-z]/i.test(t);
}

export function analisarBoleto(entrada: string, hoje = new Date()): Boleto {
  const d = soDigitos(entrada);
  if (d.length === 47) return bancario(linhaParaBarras(d), d, hoje);
  if (d.length === 48) return arrecadacao(d);
  if (d.length === 44) return d[0] === "8" ? arrecadacao(d) : bancario(d, undefined, hoje);
  throw new Error("O boleto deve ter 44, 47 ou 48 dígitos.");
}

function linhaParaBarras(l: string): string {
  return l.slice(0, 4) + l[32] + l.slice(33, 47) + l.slice(4, 9) + l.slice(10, 20) + l.slice(21, 31);
}

function bancario(barras: string, linha: string | undefined, hoje: Date): Boleto {
  const alertas: Alerta[] = [];
  let valido = mod11Bancario(barras.slice(0, 4) + barras.slice(5)) === Number(barras[4]);
  if (linha) {
    const campos: [number, number][] = [[0, 9], [10, 20], [21, 31]];
    for (const [ini, fim] of campos) {
      if (mod10(linha.slice(ini, fim)) !== Number(linha[fim])) valido = false;
    }
  }
  if (!valido) alertas.push({ nivel: "perigo", mensagem: "Os dígitos verificadores não conferem: a linha foi digitada errado ou adulterada." });

  const codigo = barras.slice(0, 3);
  const nome = bancos[codigo];
  if (!nome) alertas.push({ nivel: "atencao", mensagem: `Banco ${codigo} não está na lista dos principais. Confira se é o banco esperado.` });
  if (barras[3] !== "9") alertas.push({ nivel: "atencao", mensagem: "Moeda diferente de Real." });

  const valor = Number(barras.slice(9, 19)) / 100;
  if (valor === 0) alertas.push({ nivel: "atencao", mensagem: "Boleto sem valor impresso: o valor será digitado na hora." });
  const vencimento = dataDoFator(Number(barras.slice(5, 9)), hoje);
  if (vencimento && vencimento.getTime() < Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) {
    alertas.push({ nivel: "atencao", mensagem: "Boleto vencido: pode haver juros, ou ser um boleto antigo reaproveitado." });
  }
  alertas.push({ nivel: "info", mensagem: "Ao pagar, confira se o nome do beneficiário no app do banco é quem você espera." });

  return { tipo: "bancario", codigoDeBarras: barras, valido, valor: valor || undefined, vencimento, banco: { codigo, nome }, alertas };
}

function arrecadacao(d: string): Boleto {
  const alertas: Alerta[] = [];
  let barras = d;
  const idValor = d[2];
  const usaMod10 = idValor === "6" || idValor === "7";
  const dv = usaMod10 ? mod10 : mod11Arrecadacao;
  let valido = true;
  if (d.length === 48) {
    barras = "";
    for (let i = 0; i < 4; i++) {
      const bloco = d.slice(i * 12, i * 12 + 11);
      if (dv(bloco) !== Number(d[i * 12 + 11])) valido = false;
      barras += bloco;
    }
  }
  if (barras[0] !== "8" || !["6", "7", "8", "9"].includes(barras[2])) valido = false;
  else if (dv(barras.slice(0, 3) + barras.slice(4)) !== Number(barras[3])) valido = false;
  if (!valido) alertas.push({ nivel: "perigo", mensagem: "Os dígitos verificadores não conferem: a linha foi digitada errado ou adulterada." });

  const efetivo = idValor === "6" || idValor === "8";
  const valor = efetivo ? Number(barras.slice(4, 15)) / 100 : undefined;
  return { tipo: "arrecadacao", codigoDeBarras: barras, valido, valor: valor || undefined, segmento: segmentos[barras[1]], alertas };
}
