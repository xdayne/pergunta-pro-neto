import { describe, expect, it } from "vitest";
import { conferirLink, linksNaMensagem } from "../src/conferencia/link.js";

const niveis = (t: string) => conferirLink(t).alertas.map((a) => a.nivel);

describe("conferir link", () => {
  it("reconhece os sites oficiais e os subdomínios deles", () => {
    expect(conferirLink("https://www.caixa.gov.br/beneficios").oficial).toBe("Caixa");
    expect(conferirLink("internetbanking.caixa.gov.br").oficial).toBe("Caixa");
    expect(conferirLink("https://meu.inss.gov.br").oficial).toBe("Governo (.gov.br)");
    expect(conferirLink("itau.com.br").oficial).toBe("Itaú");
    expect(niveis("https://www.bb.com.br")).toEqual(["info"]);
  });

  it("pega o site que imita o nome do banco ou do governo", () => {
    for (const falso of ["caixa-gov.com", "https://itau-seguranca.net/login", "regularizar-cpf.online", "gov.br.consulta-cpf.com", "nubank.com.br.app-seguro.top"]) {
      const r = conferirLink(falso);
      expect(r.oficial, falso).toBeNull();
      expect(r.alertas[r.alertas.length - 1].nivel, falso).toBe("perigo");
    }
    expect(conferirLink("caixa-gov.com").alertas.at(-1)!.mensagem).toContain("caixa.gov.br");
  });

  it("truques de endereço", () => {
    expect(niveis("https://www.caixa.gov.br@golpe.ru/x")).toContain("perigo");
    expect(conferirLink("https://www.caixa.gov.br@golpe.ru/x").oficial).toBeNull();
    expect(niveis("http://187.45.10.2/boleto")).toContain("perigo");
    expect(niveis("https://xn--itu-ula.com.br")).toContain("perigo");
    expect(niveis("bit.ly/abc")).toContain("atencao");
    expect(niveis("http://bb.com.br")).toEqual(["atencao", "info"]);
  });

  it("site desconhecido pede cuidado, e texto qualquer não é link", () => {
    expect(niveis("lojadobairro.com.br")).toEqual(["atencao"]);
    expect(conferirLink("oi tudo bem").dominio).toBeNull();
  });

  it("acha os links dentro da mensagem colada", () => {
    expect(linksNaMensagem("Seu CPF foi bloqueado. Regularize em www.regularizar-cpf.online/agora, ou ligue.")).toEqual(["www.regularizar-cpf.online/agora"]);
    expect(linksNaMensagem("Oi mãe, tudo bem?")).toEqual([]);
  });
});
