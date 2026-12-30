import { expect, it } from "vitest";
import { combina } from "../src/procurar.js";

it("acha sem acento e sem maiúscula", () => {
  expect(combina("Me ofereceram um empréstimo", "emprestimo")).toBe(true);
  expect(combina("Ligaram do banco sobre o meu cartão", "CARTAO banco")).toBe(true);
  expect(combina("Chegou um link estranho", "cartão")).toBe(false);
});

it("busca vazia ou de uma letra mostra tudo", () => {
  expect(combina("Qualquer coisa", "")).toBe(true);
  expect(combina("Qualquer coisa", " a ")).toBe(true);
});

it("acha variações da palavra", () => {
  expect(combina("Estou vendendo pela internet", "vender")).toBe(true);
  expect(combina("Me ofereceram um empréstimo", "emprestimos")).toBe(true);
  expect(combina("Chegou um link estranho", "vender")).toBe(false);
});
