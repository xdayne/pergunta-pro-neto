import { describe, expect, it } from "vitest";
import { conferir, crc16, extrairCodigo, gerarPix, pareceChavePix } from "../../src/conferencia/index.js";

const pix = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
const bb = "00190500954014481606906809350314337370000000100";
const bbFormatado = "00190.50095 40144.816069 06809.350314 3 37370000000100";

describe("código colado do jeito que chega", () => {
  it("Pix com quebra de linha no meio (WhatsApp quebra linhas longas)", () => {
    const quebrado = `${pix.slice(0, 40)}\n${pix.slice(40, 90)}\r\n${pix.slice(90)}`;
    expect(extrairCodigo(quebrado)).toBe(pix);
    expect(conferir(quebrado).tipo).toBe("pix");
  });
  it("Pix dentro de uma mensagem", () => {
    const msg = `Oi, segue o pix da conta de luz:\n${pix}\nObrigado!`;
    expect(extrairCodigo(msg)).toBe(pix);
    const r = conferir(msg);
    expect(r.tipo === "pix" && r.resultado.crcValido).toBe(true);
  });
  it("Pix com espaço invisível no começo", () => {
    expect(conferir(`\u200B\uFEFF ${pix}`).tipo).toBe("pix");
  });
  it("boleto com pontos e espaços, e dentro de uma frase", () => {
    expect(conferir(bbFormatado).tipo).toBe("boleto");
    const r = conferir(`Linha digitável: ${bbFormatado}. Vence dia 10.`);
    expect(r.tipo === "boleto" && r.resultado.valido).toBe(true);
    expect(extrairCodigo(`Boleto ${bb} pague até sexta`)).toBe(bb);
  });
  it("Pix com acento no nome, gerado contando bytes", () => {
    const f = (id: string, v: string) => id + String(new TextEncoder().encode(v).length).padStart(2, "0") + v;
    const conta = f("00", "br.gov.bcb.pix") + f("01", "52998224725");
    const corpo = f("00", "01") + f("26", conta) + f("52", "0000") + f("53", "986") + f("54", "10.00") + f("58", "BR") + f("59", "José Conceição") + f("60", "SÃO PAULO") + f("62", f("05", "***")) + "6304";
    const r = conferir(corpo + crc16(corpo));
    expect(r.tipo).toBe("pix");
    if (r.tipo === "pix") {
      expect(r.resultado.nomeRecebedor).toBe("José Conceição");
      expect(r.resultado.crcValido).toBe(true);
    }
  });
});

describe("chave Pix sozinha", () => {
  it("reconhece os tipos de chave", () => {
    expect(pareceChavePix("529.982.247-25")).toBe("cpf");
    expect(pareceChavePix("11.222.333/0001-81")).toBe("cnpj");
    expect(pareceChavePix("(11) 98888-7777")).toBe("telefone");
    expect(pareceChavePix("+55 11 98888-7777")).toBe("telefone");
    expect(pareceChavePix("maria@exemplo.com.br")).toBe("email");
    expect(pareceChavePix("123e4567-e89b-12d3-a456-426614174000")).toBe("aleatoria");
  });
  it("não confunde Pix copia e cola nem boleto com chave", () => {
    expect(pareceChavePix(pix)).toBeNull();
    expect(pareceChavePix(bb)).toBeNull();
    expect(pareceChavePix("bom dia")).toBeNull();
  });
});
