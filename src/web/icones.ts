/**
 * Desenhos simples da cartilha, em traço, para sair bem até em impressora preto e branco.
 * Sem imagem de fora: tudo fica no próprio app.
 */
import type { Icone } from "../cartilha.js";

const svg = (corpo: string) =>
  `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${corpo}</svg>`;

const celular = '<rect x="13" y="4" width="22" height="40" rx="4"/><path d="M21 38h6"/>';

export const ICONES: Record<Icone, string> = {
  numero: svg(`${celular}<path d="M18 15h12l-3-3M30 23H18l3 3"/>`),
  ameaca: svg('<path d="M24 5 3 42h42Z"/><path d="M24 19v10M24 35v.5"/>'),
  pressa: svg('<circle cx="24" cy="26" r="17"/><path d="M24 15v11l7 5M19 4h10"/>'),
  senha: svg('<rect x="9" y="21" width="30" height="22" rx="3"/><path d="M15 21v-6a9 9 0 0 1 18 0v6"/><path d="M17 32h.5M24 32h.5M31 32h.5"/>'),
  taxa: svg('<path d="M17 9h14l-4 7h-6Z"/><path d="M21 16c-9 4-13 12-13 18 0 6 5 9 16 9s16-3 16-9c0-6-4-14-13-18"/><path d="M27 26c-1-2-6-2-6 1s6 2 6 5-5 3-6 1M24 23v2M24 35v2"/>'),
  link: svg('<path d="M20 28 28 20"/><path d="M22 15l3-3a8 8 0 0 1 11 11l-3 3"/><path d="M26 33l-3 3a8 8 0 0 1-11-11l3-3"/>'),
  central: svg('<path d="M9 28v-4a15 15 0 0 1 30 0v4"/><rect x="5" y="27" width="8" height="12" rx="3"/><rect x="35" y="27" width="8" height="12" rx="3"/><path d="M39 39c0 4-5 5-11 5"/>'),
  segredo: svg('<circle cx="24" cy="24" r="19"/><path d="M17 19v.5M31 19v.5"/><path d="M15 31h18M18 28v6M22 28v6M26 28v6M30 28v6"/>'),
  pare: svg('<path d="M17 25V11a3 3 0 0 1 6 0v12M23 22V8a3 3 0 0 1 6 0v14M29 22V11a3 3 0 0 1 6 0v15c0 10-5 17-13 17-6 0-9-3-12-9l-4-8a3 3 0 0 1 5-3l3 4"/>'),
  ligue: svg('<path d="M10 6h7l3 9-4 3a24 24 0 0 0 14 14l3-4 9 3v7c0 2-2 4-4 4C20 42 6 28 6 10c0-2 2-4 4-4Z"/>'),
  familia: svg('<circle cx="15" cy="12" r="5"/><circle cx="33" cy="12" r="5"/><path d="M5 42V30a10 10 0 0 1 20 0v12M23 42V30a10 10 0 0 1 20 0v12"/><circle cx="24" cy="28" r="3.5"/>'),
  banco: svg('<path d="M4 18 24 6l20 12Z"/><path d="M9 22v14M19 22v14M29 22v14M39 22v14M4 41h40"/>'),
  boletim: svg('<path d="M11 4h18l8 8v32H11Z"/><path d="M29 4v8h8M17 22h14M17 29h14M17 36h8"/>'),
  avise: svg('<path d="M6 20v8h7l15 10V10L13 20Z"/><path d="M34 18a8 8 0 0 1 0 12M38 13a15 15 0 0 1 0 22"/>'),
};

/** Escudo do cabeçalho da cartilha. */
export const ESCUDO = `<svg viewBox="0 0 64 64" width="72" height="72" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M32 4 8 13v17c0 15 10 26 24 30 14-4 24-15 24-30V13Z"/><path d="m21 32 8 8 14-16"/></svg>`;
