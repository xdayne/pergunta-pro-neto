import { describe, expect, it } from "vitest";
import { BICHOS, COISAS, palavraValida, sortearPalavra } from "../src/palavra.js";

describe("palavra-senha da família", () => {
  it("junta um bicho e uma coisa", () => {
    let k = 0;
    const seq = [2, 8];
    expect(sortearPalavra(() => seq[k++])).toBe(`${BICHOS[2]} ${COISAS[8]}`);
  });
  it("o sorteio de verdade fica dentro das listas e varia", () => {
    const vistas = new Set(Array.from({ length: 50 }, () => sortearPalavra()));
    expect(vistas.size).toBeGreaterThan(30);
    for (const p of vistas) {
      const [bicho, ...resto] = p.split(" ");
      expect(BICHOS).toContain(bicho);
      expect(COISAS).toContain(resto.join(" "));
    }
  });
  it("são 400 combinações sem repetir palavra nas listas", () => {
    expect(new Set(BICHOS).size * new Set(COISAS).size).toBe(400);
  });
  it("valida a palavra escolhida pela família", () => {
    expect(palavraValida("  Tatu   Goiaba ")).toBe("tatu goiaba");
    expect(palavraValida("abc")).toBeNull();
    expect(palavraValida("senha123")).toBeNull();
  });
});
