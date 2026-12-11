import { expect, it } from "vitest";
import { contatosValidos } from "../src/pedido.js";

it("guarda até 3 pessoas com WhatsApp válido, sem repetir número", () => {
  const r = contatosValidos([
    { nome: "Neto João", telefone: "(11) 98888-7777" },
    { nome: "", telefone: "11 97777-6666" },
    { nome: "Repetido", telefone: "11988887777" },
    { nome: "Sem DDD", telefone: "98888-1111" },
    { nome: "Ana", telefone: "21966665555" },
    { nome: "Quarta", telefone: "31955554444" },
  ]);
  expect(r).toEqual([
    { nome: "Neto João", telefone: "11988887777" },
    { nome: "Contato 2", telefone: "11977776666" },
    { nome: "Ana", telefone: "21966665555" },
  ]);
});
