import { describe, expect, it } from "vitest";
import { cartilha, cartilhaTexto } from "../src/cartilha.js";
import { SINAIS_CARTILHA, sinaisDeGolpe } from "../src/conferencia/mensagem.js";
import { ICONE_DO_SINAL } from "../src/cartilha.js";
import { ICONES } from "../src/web/icones.js";

describe("cartilha para imprimir", () => {
  it("usa a mesma lista de sinais do app", () => {
    const c = cartilha();
    expect(c.sinais).toHaveLength(SINAIS_CARTILHA.length);
    expect(c.titulo).toBe(`Golpe por mensagem: ${SINAIS_CARTILHA.length} sinais para desconfiar`);
  });

  it("cada exemplo da cartilha é reconhecido pelo próprio sinal que ele ilustra", () => {
    for (const s of SINAIS_CARTILHA) {
      const achados = sinaisDeGolpe(s.exemplo).map((a) => a.mensagem);
      expect(achados, s.exemplo).toContain(s.mensagem);
    }
  });

  it("texto para o grupo tem os sinais numerados e o que fazer se cair", () => {
    const t = cartilhaTexto();
    expect(t).toContain('1. Diz que trocou de número. Ex.: "Oi mãe, troquei de número, salva esse aqui."');
    expect(t).toContain("SE CAIU NO GOLPE");
    expect(t).toContain("MED do Pix");
  });

  it("cada sinal e cada passo tem o seu desenho", () => {
    const c = cartilha();
    for (const s of SINAIS_CARTILHA) expect(ICONE_DO_SINAL[s.titulo], s.titulo).toBeDefined();
    const usados = [...c.sinais, ...c.passosDuvida, ...c.passosSeCaiu].map((x) => x.icone);
    for (const i of usados) expect(ICONES[i], i).toContain("<svg");
    expect(new Set(c.sinais.map((s) => s.icone)).size).toBe(c.sinais.length);
  });

  it("os passos com desenho dizem o mesmo que as regras do texto", () => {
    const c = cartilha();
    expect(c.passosDuvida.map((p) => p.texto)).toEqual(c.regras);
    expect(c.passosSeCaiu.map((p) => p.texto)).toEqual(c.seCaiu);
    expect(c.passosDuvida.map((p) => p.curto)).toEqual(["Pare", "Ligue você", "Pergunte"]);
  });
});
