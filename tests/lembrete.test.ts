import { expect, it } from "vitest";
import { dobrar, escaparIcs, lembreteIcs, primeiraData } from "../src/lembrete.js";

const base = { dia: 10, hora: "19:30", inicio: new Date(2026, 11, 25) };

it("gera um evento mensal com alarme, em CRLF", () => {
  const ics = lembreteIcs({ ...base, quem: "Vó Cida" });
  expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
  expect(ics).toContain("DTSTART:20270110T193000\r\n");
  expect(ics).toContain("RRULE:FREQ=MONTHLY;BYMONTHDAY=10\r\n");
  expect(ics).toContain("BEGIN:VALARM");
  expect(ics.replace(/\r\n /g, "")).toContain("Conversar com Vó Cida sobre os golpes do mês");
  expect(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
});

it("primeira data é este mês se o dia ainda não passou", () => {
  expect(primeiraData({ ...base, dia: 28 }).getDate()).toBe(28);
  expect(primeiraData({ ...base, dia: 28 }).getMonth()).toBe(11);
  expect(primeiraData(base).getMonth()).toBe(0);
});

it("escapa e dobra conforme a RFC 5545", () => {
  expect(escaparIcs("a,b;c\nd\\")).toBe("a\\,b\\;c\\nd\\\\");
  const longa = "DESCRIPTION:" + "ação ".repeat(40);
  const dobrada = dobrar(longa);
  expect(dobrada.replace(/\r\n /g, "")).toBe(longa);
  expect(dobrada.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
});

it("recusa dia e hora inválidos", () => {
  expect(() => lembreteIcs({ ...base, dia: 31 })).toThrow("1 a 28");
  expect(() => lembreteIcs({ ...base, hora: "25:00" })).toThrow("Hora");
});
