import { expect, it } from "vitest";
import { avaliarApp, eAcessoRemoto, PERGUNTAS_APP, SE_JA_INSTALOU } from "../src/app.js";

it("reconhece apps de acesso remoto, com ou sem acento e maiúscula", () => {
  expect(eAcessoRemoto("AnyDesk")).toBe(true);
  expect(eAcessoRemoto("TeamViewer QuickSupport")).toBe(true);
  expect(eAcessoRemoto("Área de Trabalho Remota do Chrome")).toBe(true);
  expect(eAcessoRemoto("WhatsApp")).toBe(false);
  expect(eAcessoRemoto("   ")).toBe(false);
});

it("qualquer sinal é golpe", () => {
  for (const p of PERGUNTAS_APP) expect(avaliarApp([p.id]).golpe).toBe(true);
  expect(avaliarApp([])).toMatchObject({ golpe: false, alertas: [] });
});

it("o nome do app entra no topo dos alertas", () => {
  const r = avaliarApp(["na_linha"], " anydesk ");
  expect(r.titulo).toContain("Não instale");
  expect(r.alertas[0]).toContain('"anydesk" é um app de acesso remoto');
  expect(r.alertas).toHaveLength(2);
  expect(SE_JA_INSTALOU[0]).toContain("Desligue o wi-fi");
});
