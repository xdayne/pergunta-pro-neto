import { describe, expect, it } from "vitest";
import { analisarBoleto, dataDoFator, mod10, mod11Bancario, conferir } from "../../src/conferencia/index.js";

const HOJE = new Date("2026-12-09T12:00:00Z");

function montarLinha(banco: string, fator: string, valorCentavos: number, livre: string): string {
  const valor = String(valorCentavos).padStart(10, "0");
  const semDv = banco + "9" + fator + valor + livre;
  const dv = mod11Bancario(semDv);
  const barras = semDv.slice(0, 4) + dv + semDv.slice(4);
  const c1 = barras.slice(0, 4) + barras.slice(19, 24);
  const c2 = barras.slice(24, 34);
  const c3 = barras.slice(34, 44);
  return c1 + mod10(c1) + c2 + mod10(c2) + c3 + mod10(c3) + dv + fator + valor;
}

describe("boleto bancário", () => {
  it("valida exemplo real do Banco do Brasil", () => {
    const b = analisarBoleto("00190500954014481606906809350314337370000000100", HOJE);
    expect(b.valido).toBe(true);
    expect(b.banco?.nome).toBe("Banco do Brasil");
    expect(b.valor).toBe(1);
  });

  it("lê valor, banco e vencimento de uma linha montada", () => {
    // fator 1000 = 22/02/2025 no ciclo novo; 1000 + 655 = 09/12/2026
    const linha = montarLinha("341", "1655", 15990, "1".repeat(25));
    const b = analisarBoleto(linha, HOJE);
    expect(b.valido).toBe(true);
    expect(b.valor).toBe(159.9);
    expect(b.banco?.nome).toBe("Itaú Unibanco");
    expect(b.vencimento?.toISOString().slice(0, 10)).toBe("2026-12-09");
  });

  it("detecta um dígito alterado", () => {
    const linha = montarLinha("237", "1700", 5000, "2".repeat(25));
    const adulterada = linha.slice(0, 40) + (linha[40] === "9" ? "0" : String(Number(linha[40]) + 1)) + linha.slice(41);
    expect(analisarBoleto(adulterada, HOJE).valido).toBe(false);
  });

  it("avisa sobre boleto vencido", () => {
    const b = analisarBoleto(montarLinha("104", "1500", 1000, "3".repeat(25)), HOJE);
    expect(b.alertas.some((a) => a.mensagem.includes("vencido"))).toBe(true);
  });
});

describe("dataDoFator", () => {
  it("usa o ciclo antigo para datas antigas", () => {
    expect(dataDoFator(1000, new Date("2001-01-01"))?.toISOString().slice(0, 10)).toBe("2000-07-03");
  });
  it("usa o ciclo novo após 22/02/2025", () => {
    expect(dataDoFator(1000, new Date("2025-03-01"))?.toISOString().slice(0, 10)).toBe("2025-02-22");
  });
  it("fator zero não tem vencimento", () => {
    expect(dataDoFator(0)).toBeUndefined();
  });
});

describe("arrecadação (contas de consumo e tributos)", () => {
  it("valida conta de energia", () => {
    const b = analisarBoleto("836200000005 667800481000 180975657313 001589636081");
    expect(b.tipo).toBe("arrecadacao");
    expect(b.valido).toBe(true);
    expect(b.valor).toBe(66.78);
    expect(b.segmento).toBe("Energia elétrica e gás");
  });
  it("detecta bloco adulterado", () => {
    expect(analisarBoleto("836200000005 667800481000 180975657313 001589636082").valido).toBe(false);
  });
});

describe("conferir", () => {
  it("rejeita texto desconhecido", () => {
    expect(() => conferir("olá")).toThrow();
  });
});
