import { describe, expect, it } from "vitest";
import { conferirTelefone } from "../src/conferencia/telefone.js";

describe("conferir telefone", () => {
  it("celular e fixo brasileiros, com ou sem +55", () => {
    expect(conferirTelefone("+55 11 98765-4321")).toMatchObject({ tipo: "celular", numero: "(11) 98765-4321" });
    expect(conferirTelefone("(11) 98765-4321").tipo).toBe("celular");
    expect(conferirTelefone("011 4433-2211")).toMatchObject({ tipo: "fixo", numero: "(11) 4433-2211" });
    expect(conferirTelefone("5511987654321").tipo).toBe("celular");
  });

  it("número de fora do Brasil é perigo", () => {
    const r = conferirTelefone("+1 (555) 201-3344");
    expect(r.tipo).toBe("estrangeiro");
    expect(r.alertas[0].nivel).toBe("perigo");
    expect(conferirTelefone("0044 7700 900123").tipo).toBe("estrangeiro");
  });

  it("DDD que não existe", () => {
    const r = conferirTelefone("(20) 98765-4321");
    expect(r.tipo).toBe("invalido");
    expect(r.alertas[0].mensagem).toContain("DDD 20 não existe");
  });

  it("centrais, telemarketing e número pago", () => {
    expect(conferirTelefone("0800 729 0101").tipo).toBe("central");
    expect(conferirTelefone("4004-0001").tipo).toBe("central");
    expect(conferirTelefone("0303 123 4567").tipo).toBe("telemarketing");
    expect(conferirTelefone("0900 123 4567").tipo).toBe("pago");
  });

  it("número curto ou bagunçado", () => {
    expect(conferirTelefone("12345").tipo).toBe("invalido");
  });
});
