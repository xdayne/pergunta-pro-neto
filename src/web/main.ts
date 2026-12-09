import { conferir, descricaoTipoChave, type Alerta } from "../index.js";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const entrada = $<HTMLTextAreaElement>("entrada");
const esperado = $<HTMLInputElement>("esperado");
const saida = $<HTMLElement>("resultado");

const moeda = (v?: number) => (v === undefined ? "a definir" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
const data = (d?: Date) => (d ? d.toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "sem vencimento");

function esc(t: string): string {
  const d = document.createElement("div");
  d.textContent = t;
  return d.innerHTML;
}

function normalizar(t: string): string {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function render(linhas: [string, string][], alertas: Alerta[]) {
  const perigo = alertas.some((a) => a.nivel === "perigo");
  const atencao = alertas.some((a) => a.nivel === "atencao");
  const status = perigo ? ["perigo", "Não pague: há sinais de problema."] : atencao ? ["atencao", "Confira os pontos abaixo antes de pagar."] : ["ok", "Nenhum problema encontrado."];
  saida.innerHTML = `
    <div class="status ${status[0]}">${status[1]}</div>
    <dl>${linhas.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    <ul class="alertas">${alertas.map((a) => `<li class="${a.nivel}">${esc(a.mensagem)}</li>`).join("")}</ul>`;
}

function executar() {
  const texto = entrada.value.trim();
  if (!texto) { saida.innerHTML = ""; return; }
  try {
    const r = conferir(texto);
    if (r.tipo === "pix") {
      const p = r.resultado;
      const alertas = [...p.alertas];
      if (esperado.value.trim() && p.nomeRecebedor && !normalizar(p.nomeRecebedor).includes(normalizar(esperado.value).slice(0, 6))) {
        alertas.unshift({ nivel: "perigo", mensagem: `O recebedor é "${p.nomeRecebedor}", diferente de quem você espera.` });
      }
      render([
        ["Tipo", p.tipo === "dinamico" ? "Pix dinâmico (cobrança)" : "Pix estático"],
        ["Recebedor", p.nomeRecebedor ?? "não informado"],
        ["Cidade", p.cidade ?? "não informada"],
        ["Valor", moeda(p.valor)],
        ...(p.chave ? [["Chave", `${p.chave} (${descricaoTipoChave[p.tipoChave ?? "desconhecida"]})`] as [string, string]] : []),
        ...(p.urlCobranca ? [["Servidor da cobrança", p.urlCobranca] as [string, string]] : []),
      ], alertas);
    } else {
      const b = r.resultado;
      render([
        ["Tipo", b.tipo === "bancario" ? "Boleto bancário" : "Conta de consumo / tributo"],
        ...(b.banco ? [["Banco", `${b.banco.codigo} · ${b.banco.nome ?? "desconhecido"}`] as [string, string]] : []),
        ...(b.segmento ? [["Segmento", b.segmento] as [string, string]] : []),
        ["Valor", moeda(b.valor)],
        ...(b.tipo === "bancario" ? [["Vencimento", data(b.vencimento)] as [string, string]] : []),
        ["Dígitos verificadores", b.valido ? "conferem" : "NÃO conferem"],
      ], b.alertas);
    }
  } catch (e) {
    saida.innerHTML = `<div class="status perigo">${esc((e as Error).message)}</div>`;
  }
}

$("conferir").addEventListener("click", executar);
entrada.addEventListener("input", executar);
esperado.addEventListener("input", executar);
