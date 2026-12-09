import { describe, expect, it } from "vitest";
import { analisarPix, crc16, gerarPix, ehPix, lerTlv } from "../../src/conferencia/index.js";

// Exemplo oficial do Manual de Padrões para Iniciação do Pix (Banco Central)
const EXEMPLO_BCB =
  "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";

describe("crc16", () => {
  it("bate com o exemplo oficial do Banco Central", () => {
    expect(crc16(EXEMPLO_BCB.slice(0, -4))).toBe("1D3D");
  });
});

describe("analisarPix", () => {
  it("lê o exemplo oficial", () => {
    const p = analisarPix(EXEMPLO_BCB);
    expect(p.crcValido).toBe(true);
    expect(p.nomeRecebedor).toBe("Fulano de Tal");
    expect(p.cidade).toBe("BRASILIA");
    expect(p.tipoChave).toBe("aleatoria");
    expect(p.tipo).toBe("estatico");
    expect(p.valor).toBeUndefined();
  });

  it("detecta Pix adulterado (nome trocado sem recalcular CRC)", () => {
    const adulterado = EXEMPLO_BCB.replace("Fulano de Tal", "Golpista S.A.");
    const p = analisarPix(adulterado);
    expect(p.crcValido).toBe(false);
    expect(p.alertas.some((a) => a.nivel === "perigo")).toBe(true);
  });

  it("alerta quando a chave é CPF", () => {
    const pix = gerarPix({ chave: "52998224725", nome: "Loja Exemplo", cidade: "SAO PAULO", valor: 49.9 });
    const p = analisarPix(pix);
    expect(p.crcValido).toBe(true);
    expect(p.valor).toBe(49.9);
    expect(p.tipoChave).toBe("cpf");
    expect(p.alertas.some((a) => a.mensagem.includes("pessoa física"))).toBe(true);
  });

  it("identifica Pix dinâmico pela URL", () => {
    const f = (id: string, v: string) => id + String(v.length).padStart(2, "0") + v;
    const conta = f("00", "br.gov.bcb.pix") + f("25", "pix.exemplo.com.br/qr/v2/abc123");
    const corpo = f("00", "01") + f("01", "12") + f("26", conta) + f("52", "0000") + f("53", "986") +
      f("58", "BR") + f("59", "Empresa X") + f("60", "RECIFE") + f("62", f("05", "***")) + "6304";
    const p = analisarPix(corpo + crc16(corpo));
    expect(p.tipo).toBe("dinamico");
    expect(p.urlCobranca).toContain("pix.exemplo.com.br");
  });

  it("recusa texto sem estrutura TLV", () => {
    expect(() => lerTlv("00ZZabc")).toThrow();
    expect(ehPix("qualquer coisa")).toBe(false);
  });
});
