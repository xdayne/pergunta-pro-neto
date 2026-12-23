import { describe, expect, it } from "vitest";
import { gerarPix } from "../src/conferencia/index.js";
import { codificar, numeroWhatsApp, decodificar, linkDoPedido, linkWhatsApp, mensagemPedido, mensagemResposta, lerValor, recomendacao, resumo, type Pedido } from "../src/pedido.js";

const pixLuz = gerarPix({ chave: "11222333000181", nome: "Energia Paulista SA", cidade: "SAO PAULO", valor: 187.4 });
const pedido: Pedido = { codigo: pixLuz, quem: "Vó Maria", esperado: "Conta de luz", em: "2026-12-09T15:00:00.000Z" };

describe("codificação do pedido no link", () => {
  it("ida e volta preserva tudo, inclusive acentos", () => {
    expect(decodificar(`#p=${codificar(pedido)}`)).toEqual(pedido);
  });
  it("o link não tem caracteres que quebram no WhatsApp", () => {
    const link = linkDoPedido("https://xdayne.github.io/pergunta-pro-neto/", pedido);
    expect(link).toMatch(/^https:\/\/xdayne\.github\.io\/pergunta-pro-neto\/#p=[A-Za-z0-9_-]+$/);
  });
  it("ignora o hash antigo ao montar um novo link", () => {
    expect(linkDoPedido("https://x.com/#p=velho", pedido)).not.toContain("velho");
  });
  it("recusa link adulterado ou cortado", () => {
    expect(() => decodificar("#p=abc")).toThrow("Link inválido");
    expect(() => decodificar(`#p=${codificar(pedido).slice(0, 20)}`)).toThrow("Link inválido");
  });
  it("limita o tamanho dos textos livres", () => {
    const longo = { ...pedido, quem: "x".repeat(500) };
    expect(decodificar(codificar(longo)).quem).toHaveLength(40);
  });
});

describe("mensagens", () => {
  it("resume o Pix com recebedor e valor em reais", () => {
    expect(resumo(pixLuz)).toBe("Pix para Energia Paulista SA, R$ 187,40");
  });
  it("pedido inclui quem pede, o resumo, o que a pessoa espera e o link", () => {
    const m = mensagemPedido(pedido, "https://l.ink/#p=1");
    expect(m).toContain("Vó Maria");
    expect(m).toContain("Energia Paulista SA");
    expect(m).toContain("Conta de luz");
    expect(m).toContain("https://l.ink/#p=1");
  });
  it("respostas são inequívocas", () => {
    expect(mensagemResposta("pode", pedido)).toMatch(/^Conferi: PODE PAGAR/);
    expect(mensagemResposta("nao", pedido)).toMatch(/^NÃO PAGUE!/);
    expect(mensagemResposta("ligar", pedido)).toMatch(/não pague ainda/);
  });
  it("link do WhatsApp com e sem telefone", () => {
    expect(linkWhatsApp("oi", "(11) 98888-7777")).toBe("https://wa.me/5511988887777?text=oi");
    expect(linkWhatsApp("oi", "+55 11 98888-7777")).toBe("https://wa.me/5511988887777?text=oi");
    expect(linkWhatsApp("oi", "abc")).toBe("https://wa.me/?text=oi");
    expect(linkWhatsApp("olá mundo")).toBe("https://wa.me/?text=ol%C3%A1%20mundo");
  });
});

describe("recomendação ao familiar", () => {
  it("ok quando recebedor bate com o esperado", () => {
    expect(recomendacao(pixLuz, "Energia Paulista").nivel).toBe("ok");
  });
  it("perigo quando o dinheiro vai para outra pessoa", () => {
    const golpe = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
    const r = recomendacao(golpe, "Conta de luz");
    expect(r.nivel).toBe("perigo");
    expect(r.texto).toContain("Joao Silva");
  });
  it("perigo quando o código foi adulterado", () => {
    const adulterado = pixLuz.replace("Energia Paulista SA", "Energia Paulista SB");
    expect(recomendacao(adulterado).nivel).toBe("perigo");
  });
});

describe("valor esperado", () => {
  it("lê valor digitado do jeito brasileiro", () => {
    expect(lerValor("187,40")).toBe(187.4);
    expect(lerValor("R$ 1.234,56")).toBe(1234.56);
    expect(lerValor("50")).toBe(50);
    expect(lerValor("")).toBeUndefined();
    expect(lerValor("abc")).toBeUndefined();
  });

  it("perigo se cobra mais que o esperado, atenção se cobra menos, ok se bate", () => {
    const pix = gerarPix({ chave: "11222333000181", nome: "Energia Paulista SA", cidade: "SAO PAULO", valor: 1874 });
    const r = recomendacao(pix, "Energia Paulista", 187.4);
    expect(r.nivel).toBe("perigo");
    expect(r.texto.replace(/\s/g, " ")).toContain("R$ 1.874,00");
    expect(recomendacao(pix, "Energia Paulista", 2000).nivel).toBe("atencao");
    expect(recomendacao(pix, "Energia Paulista", 1874).nivel).toBe("ok");
  });

  it("Pix sem valor pede para conferir na hora", () => {
    const semValor = gerarPix({ chave: "11222333000181", nome: "Energia Paulista SA", cidade: "SAO PAULO" });
    expect(recomendacao(semValor, undefined, 50).texto.replace(/\s/g, " ")).toContain("R$ 50,00");
  });

  it("valor esperado viaja no link", () => {
    const p = { codigo: "x", quem: "Vó", valorEsperado: 187.4, em: "2026-12-15T00:00:00Z" };
    expect(decodificar(linkDoPedido("https://a/", p).split("#")[1]).valorEsperado).toBe(187.4);
  });
});

describe("mensagem que veio junto", () => {
  it("viaja no link e vira perigo com dois sinais, mesmo com código certo", () => {
    const comMsg: Pedido = { ...pedido, mensagem: "Sua luz será cortada hoje! Pague imediatamente." };
    const volta = decodificar(`#p=${codificar(comMsg)}`);
    expect(volta.mensagem).toBe(comMsg.mensagem);
    const r = recomendacao(volta.codigo, volta.esperado, undefined, volta.mensagem);
    expect(r.nivel).toBe("perigo");
    expect(r.texto).toContain("2 sinais de golpe");
  });
  it("sem mensagem, nada muda", () => {
    expect(recomendacao(pixLuz, "Conta de luz", undefined, "").nivel).toBe(recomendacao(pixLuz, "Conta de luz").nivel);
  });
});

describe("numeroWhatsApp", () => {
  it("põe o 55 do Brasil quando a pessoa digita só DDD e número", () => {
    expect(numeroWhatsApp("(11) 98888-7777")).toBe("5511988887777");
    expect(numeroWhatsApp("11 3333-4444")).toBe("551133334444");
    expect(numeroWhatsApp("0 21 96666-5555")).toBe("5521966665555");
    expect(numeroWhatsApp("+55 (55) 99999-8888")).toBe("5555999998888");
    expect(numeroWhatsApp("55 99999-8888")).toBe("5555999998888");
  });
  it("recusa número sem DDD ou incompleto", () => {
    expect(numeroWhatsApp("98888-7777")).toBeNull();
    expect(numeroWhatsApp("")).toBeNull();
    expect(numeroWhatsApp("(00) 98888-7777")).toBeNull();
  });
  it("mantém número de outro país que já vem com o código", () => {
    expect(numeroWhatsApp("+351 912 345 678")).toBe("351912345678");
  });
});
