import { describe, expect, it } from "vitest";
import { gerarPix } from "../src/conferencia/index.js";
import { passos, relato } from "../src/socorro.js";

const pix = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 350 });

describe("caí no golpe", () => {
  it("relato do Pix traz recebedor, chave, valor, data e pede o MED", () => {
    const r = relato({ codigo: pix, quando: "2026-12-18T14:05", valorPago: 350, comoFoi: "Disse que era meu neto com número novo." });
    expect(r.tipo).toBe("pix");
    expect(r.texto).toContain("Paguei em 18/12/2026 às 14:05 o valor de R$");
    expect(r.texto).toContain('Pix para "Joao Silva", RECIFE');
    expect(r.texto).toContain("52998224725");
    expect(r.texto).toContain("Mecanismo Especial de Devolução (MED)");
    expect(r.texto).toContain("neto com número novo");
  });
  it("sem código, ainda gera o relato; código estranho entra como texto", () => {
    expect(relato({ quando: "2026-12-18" }).texto).toBe("Fui vítima de golpe. Paguei em 18/12/2026.");
    expect(relato({ quando: "2026-12-18", codigo: "abc" }).texto).toContain("Código usado no pagamento: abc.");
  });
  it("passos: Pix fala do MED e do prazo; boleto não promete MED", () => {
    expect(passos("pix")[0]).toContain("MED do Pix");
    expect(passos("pix")[0]).toContain("80 dias");
    expect(passos("boleto")[0]).not.toContain("MED");
    expect(passos("pix").some((p) => p.includes("recuperar"))).toBe(true);
  });
});
