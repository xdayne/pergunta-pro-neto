import { describe, expect, it } from "vitest";
import { sinaisDeGolpe } from "../../src/conferencia/index.js";

describe("sinais de golpe na mensagem", () => {
  it("golpe do número novo com pressa vira perigo", () => {
    const s = sinaisDeGolpe("Oi mãe, TROQUEI DE NÚMERO. Preciso pagar um boleto urgente, me ajuda?");
    expect(s).toHaveLength(2);
    expect(s.every((a) => a.nivel === "perigo")).toBe(true);
    expect(s[0].mensagem).toContain("trocou de número");
  });

  it("falsa central pedindo código", () => {
    const m = sinaisDeGolpe("Central de segurança: identificamos compra suspeita. Informe o código que chegou por SMS.");
    const t = m.map((a) => a.mensagem).join(" ");
    expect(t).toContain("central de segurança");
    expect(t).toContain("Pede senha, código");
  });

  it("taxa para liberar prêmio e link encurtado", () => {
    expect(sinaisDeGolpe("Você ganhou! Pague a taxa de liberação em bit.ly/xyz")).toHaveLength(2);
  });

  it("um sinal só é atenção; mensagem comum não gera alerta", () => {
    expect(sinaisDeGolpe("Sua fatura vence amanhã, último dia sem juros")[0].nivel).toBe("atencao");
    expect(sinaisDeGolpe("Segue o boleto do condomínio de dezembro. Obrigado!")).toEqual([]);
    expect(sinaisDeGolpe("   ")).toEqual([]);
  });
});
