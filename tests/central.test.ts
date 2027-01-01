import { expect, it } from "vitest";
import { avaliarCentral, PASSOS_CENTRAL, PERGUNTAS_CENTRAL } from "../src/central.js";

it("6 perguntas e passo de ligar para o verso do cartão", () => {
  expect(new Set(PERGUNTAS_CENTRAL.map((p) => p.id)).size).toBe(6);
  expect(PASSOS_CENTRAL.join(" ")).toContain("verso do cartão");
});

it("código, conta segura, app ou segredo é perigo; só a ligação é atenção", () => {
  for (const id of ["codigo", "conta-segura", "app", "segredo"]) expect(avaliarCentral([id]).nivel).toBe("perigo");
  expect(avaliarCentral(["ligou"]).nivel).toBe("atencao");
  expect(avaliarCentral([]).titulo).toContain("desligue");
});
