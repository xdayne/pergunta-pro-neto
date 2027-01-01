import { dicaDigitos } from "../conferencia/digitos.js";
import { combina } from "../procurar.js";
import { conferir, extrairCodigo, pareceChavePix, conferirLink, conferirTelefone, descricaoTipoChave, linksNaMensagem, sinaisDeGolpe } from "../conferencia/index.js";
import qrcode from "qrcode-generator";
import { CASOS, corrigir } from "../treino.js";
import { DICAS, palavraValida, sortearPalavra } from "../palavra.js";
import { passos, relato } from "../socorro.js";
import { cartilha, cartilhaTexto, type Passo } from "../cartilha.js";
import { ESCUDO, ICONES } from "./icones.js";
import { cameraDisponivel, criarLeituraCamera, lerDeArquivo, motivoCamera } from "./camera.js";
import { AJUSTES, progresso } from "../protecao.js";
import { lembreteIcs } from "../lembrete.js";
import { avaliarTrabalho, PASSOS_TRABALHO, PERGUNTAS_TRABALHO } from "../trabalho.js";
import { avaliarInss, PASSOS_INSS, PERGUNTAS_INSS } from "../inss.js";
import { avaliarAmor, PASSOS_AMOR, PERGUNTAS_AMOR } from "../amor.js";
import { avaliarMotoboy, PASSOS_MOTOBOY, PERGUNTAS_MOTOBOY } from "../motoboy.js";
import { avaliarEmprestimo, PASSOS_EMPRESTIMO, PERGUNTAS_EMPRESTIMO } from "../emprestimo.js";
import { avaliarVenda, PASSOS_VENDA, PERGUNTAS_VENDA } from "../venda.js";
import { avaliarEngano, PASSOS_ENGANO, PERGUNTAS_ENGANO } from "../engano.js";
import { avaliarCentral, PASSOS_CENTRAL, PERGUNTAS_CENTRAL } from "../central.js";
import { avaliarLeilao, PASSOS_LEILAO, PERGUNTAS_LEILAO } from "../leilao.js";
import { avaliarApp, PERGUNTAS_APP, SE_JA_INSTALOU } from "../app.js";
import { avaliarCompra, PASSOS_COMPRA, PERGUNTAS_COMPRA } from "../compra.js";
import { contatosValidos, decodificar, lerValor, type Contato, linkDoPedido, linkWhatsApp, mensagemPedido, mensagemResposta, recomendacao, type Pedido, type Veredito } from "../pedido.js";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (t: string) => { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; };
const moeda = (v?: number) => (v === undefined ? "a definir" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));

function mostrar(id: string) {
  for (const s of document.querySelectorAll("main > section")) (s as HTMLElement).hidden = s.id !== id;
}

/** QR Code em SVG (nítido em qualquer tela). O texto vem do próprio link do pedido. */
function qrSvg(texto: string): string {
  const qr = qrcode(0, "M");
  qr.addData(texto);
  qr.make();
  return qr.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
}

/** Lê em voz alta (pt-BR) a recomendação e os alertas, para quem enxerga pouco. */
function ligarOuvir(botao: string, rec: string, alertas: string) {
  const b = $(botao);
  if (!("speechSynthesis" in window)) return;
  b.hidden = false;
  b.onclick = () => {
    const partes = [$(rec).textContent ?? "", ...[...$(alertas).querySelectorAll("li")].map((li) => li.textContent ?? "")];
    const fala = new SpeechSynthesisUtterance(partes.filter(Boolean).join(". "));
    fala.lang = "pt-BR";
    fala.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(fala);
  };
}

/** Botão liga/desliga de aparência (letra maior, contraste alto) que lembra da escolha. */
function ligarAlternancia(id: string, classe: string, chave: string, padrao: () => boolean) {
  const b = $(id);
  const aplicar = (ligado: boolean) => {
    document.documentElement.classList.toggle(classe, ligado);
    b.setAttribute("aria-pressed", String(ligado));
  };
  const salvo = localStorage.getItem(chave);
  aplicar(salvo === null ? padrao() : salvo === "sim");
  b.addEventListener("click", () => {
    const ligado = b.getAttribute("aria-pressed") !== "true";
    localStorage.setItem(chave, ligado ? "sim" : "nao");
    aplicar(ligado);
  });
}

function ligarLetraMaior() {
  // compatível com a escolha gravada nas versões antigas ("grande"/"normal")
  const antigo = localStorage.getItem("letra");
  if (antigo === "grande" || antigo === "normal") localStorage.setItem("letra", antigo === "grande" ? "sim" : "nao");
  ligarAlternancia("letra-maior", "letra-grande", "letra", () => false);
  // Contraste alto: começa ligado se o celular já pede mais contraste.
  ligarAlternancia("contraste", "contraste-alto", "contraste", () => matchMedia("(prefers-contrast: more)").matches);
}

/** Ajudas da tela de pedido para quem tem dificuldade com o celular:
 *  botão de colar, aviso na hora quando o código foi entendido e resumo de quem vai conferir. */
function ligarAjudasDoPedido(campos: { nome: HTMLInputElement; tel: HTMLInputElement }[]) {
  const codigo = $<HTMLTextAreaElement>("codigo");
  const ok = $("codigo-ok");
  const avisar = () => {
    const texto = codigo.value.trim();
    if (!texto) { ok.textContent = ""; return; }
    try {
      const r = conferir(texto);
      ok.textContent = r.tipo === "pix" ? "Entendi: é um Pix. Agora vá para o passo 2." : "Entendi: é um boleto. Agora vá para o passo 2.";
      $("erro-pedir").textContent = "";
    } catch {
      ok.textContent = "";
    }
  };
  codigo.addEventListener("input", avisar);

  const colar = $("colar");
  if (navigator.clipboard && "readText" in navigator.clipboard) {
    colar.hidden = false;
    colar.addEventListener("click", async () => {
      try {
        const texto = (await navigator.clipboard.readText()).trim();
        if (!texto) throw new Error("vazio");
        codigo.value = texto;
        avisar();
        if (!ok.textContent) $("erro-pedir").textContent = "Colei o que estava copiado, mas não parece um Pix nem um boleto. Confira se copiou o código inteiro.";
      } catch {
        $("erro-pedir").textContent = "Não consegui colar sozinho. Toque e segure dentro da caixa abaixo e escolha Colar.";
        codigo.focus();
      }
    });
  }

  const resumo = $("resumo-config");
  const atualizarResumo = () => {
    const nomes = contatosValidos(campos.map((c) => ({ nome: c.nome.value, telefone: c.tel.value }))).map((c) => c.nome);
    resumo.textContent = nomes.length ? `Quem vai conferir: ${nomes.join(", ")} (toque para mudar)` : "Seu nome e quem vai conferir";
  };
  for (const c of campos) { c.nome.addEventListener("input", atualizarResumo); c.tel.addEventListener("input", atualizarResumo); }
  atualizarResumo();
}

/**
 * Contatos guardados no aparelho. Se o que estiver guardado vier quebrado (outra versão, limpeza
 * pela metade), a tela abre vazia em vez de travar.
 */
function contatosSalvos(): Contato[] {
  const antigo = [{ nome: "", telefone: localStorage.getItem("telefone") ?? "" }];
  try {
    const d: unknown = JSON.parse(localStorage.getItem("contatos") ?? "null");
    if (!Array.isArray(d)) return antigo;
    return d.filter((c) => c && typeof c === "object").map((c) => ({ nome: String(c.nome ?? ""), telefone: String(c.telefone ?? "") }));
  } catch {
    return antigo;
  }
}

/**
 * Abre o WhatsApp numa aba nova. Alguns navegadores (os de dentro do Instagram e do Facebook,
 * ou com bloqueio de janelas) não deixam; por isso aparece também um link para tocar.
 */
function abrirWhatsApp(url: string, depoisDe: HTMLElement) {
  window.open(url, "_blank", "noopener");
  let reserva = depoisDe.nextElementSibling as HTMLElement | null;
  if (!reserva?.classList.contains("reserva-whats")) {
    reserva = document.createElement("p");
    reserva.className = "reserva-whats";
    reserva.setAttribute("role", "status");
    depoisDe.after(reserva);
  }
  reserva.innerHTML = "";
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = "O WhatsApp não abriu? Toque aqui.";
  a.title = "Abre o WhatsApp em outra aba";
  reserva.append(a);
}

/** Mostra o erro do código e leva a pessoa de volta para a caixa, sem ela precisar procurar. */
function erroCodigo() {
  const texto = $<HTMLTextAreaElement>("codigo").value.trim();
  const chave = texto ? pareceChavePix(texto) : null;
  const nomes = { cpf: "um CPF", cnpj: "um CNPJ", telefone: "um número de celular", email: "um e-mail", aleatoria: "uma chave aleatória" } as const;
  $("erro-pedir").textContent = !texto
    ? "Primeiro cole o código do Pix ou do boleto no passo 1."
    : chave
      ? `Isso parece ${nomes[chave]}, ou seja, só a chave Pix. Ela sozinha não mostra o valor nem confirma para quem vai o dinheiro. Peça a quem cobrou o Pix “copia e cola” ou o QR Code. Se for pagar pela chave, confira no app do banco o nome que aparece antes de confirmar.`
      : (dicaDigitos(texto) ?? "Não reconheci esse código. Copie o Pix inteiro ou digite todos os números do boleto, e tente de novo.");
  $("codigo-ok").textContent = "";
  const codigo = $<HTMLTextAreaElement>("codigo");
  codigo.scrollIntoView({ block: "center" });
  codigo.focus();
}

function telaPedir() {
  mostrar("tela-pedir");
  const quem = $<HTMLInputElement>("quem");
  const campos = [1, 2, 3].map((i) => ({
    nome: $<HTMLInputElement>(`nome-${i}`),
    tel: $<HTMLInputElement>(i === 1 ? "telefone" : `telefone-${i}`),
  }));
  quem.value = localStorage.getItem("quem") ?? "";
  // Compatível com a versão antiga, que guardava um telefone só.
  const salvos = contatosSalvos();
  salvos.forEach((c, i) => {
    if (!campos[i]) return;
    campos[i].nome.value = c.nome;
    campos[i].tel.value = c.telefone;
  });
  if (!quem.value) $<HTMLDetailsElement>("config").open = true;
  ligarAjudasDoPedido(campos);

  $("perguntar").addEventListener("click", () => {
    const codigo = extrairCodigo($<HTMLTextAreaElement>("codigo").value);
    const erro = $("erro-pedir");
    erro.textContent = "";
    try {
      conferir(codigo);
    } catch {
      erroCodigo();
      return;
    }
    localStorage.setItem("quem", quem.value.trim());
    const digitados = campos.map((c) => ({ nome: c.nome.value, telefone: c.tel.value }));
    localStorage.setItem("contatos", JSON.stringify(digitados));
    const contatos = contatosValidos(digitados);
    const pedido: Pedido = { codigo, quem: quem.value.trim() || "alguém da família", esperado: $<HTMLInputElement>("esperado").value.trim() || undefined, valorEsperado: lerValor($<HTMLInputElement>("valor-esperado").value), mensagem: $<HTMLTextAreaElement>("mensagem").value.trim() || undefined, em: new Date().toISOString() };
    const link = linkDoPedido(location.href, pedido);
    const enviar = (telefone?: string) => abrirWhatsApp(linkWhatsApp(mensagemPedido(pedido, link), telefone), $("perguntar"));
    const digitouAlgum = campos.some((c) => c.tel.value.replace(/\D/g, "").length > 0);
    if (!contatos.length && digitouAlgum) {
      // Número incompleto: melhor avisar do que abrir o WhatsApp com "número inválido".
      erro.textContent = "O número do WhatsApp parece incompleto. Digite o DDD e o número, por exemplo (11) 98888-7777.";
      const config = $<HTMLDetailsElement>("config");
      config.open = true;
      const campo = campos.find((c) => c.tel.value.trim()) ?? campos[0];
      campo.tel.scrollIntoView({ block: "center" });
      campo.tel.focus();
      return;
    }
    if (contatos.length <= 1) {
      // Sem número: o WhatsApp abre e a pessoa escolhe para quem mandar.
      enviar(contatos[0]?.telefone);
      return;
    }
    const caixa = $("botoes-contato");
    caixa.innerHTML = "";
    for (const c of contatos) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "secundario";
      b.textContent = `Perguntar para ${c.nome}`;
      b.addEventListener("click", () => enviar(c.telefone));
      caixa.append(b);
    }
    $("escolher-contato").hidden = false;
    (caixa.firstElementChild as HTMLButtonElement).focus();
  });

  $("conferir-eu").addEventListener("click", () => {
    const codigo = extrairCodigo($<HTMLTextAreaElement>("codigo").value);
    const erro = $("erro-pedir");
    erro.textContent = "";
    try {
      conferir(codigo);
    } catch {
      erroCodigo();
      $("resultado-proprio").hidden = true;
      return;
    }
    preencherAnalise(codigo, $<HTMLInputElement>("esperado").value.trim() || undefined, lerValor($<HTMLInputElement>("valor-esperado").value), { rec: "recomendacao-propria", dados: "dados-proprios", alertas: "alertas-proprios" }, [], $<HTMLTextAreaElement>("mensagem").value.trim() || undefined);
    $("resultado-proprio").hidden = false;
    ligarOuvir("ouvir-proprio", "recomendacao-propria", "alertas-proprios");
  });

  $("mostrar-qr").addEventListener("click", () => {
    const codigo = extrairCodigo($<HTMLTextAreaElement>("codigo").value);
    const erro = $("erro-pedir");
    erro.textContent = "";
    try {
      conferir(codigo);
    } catch {
      erroCodigo();
      $("qr-pedido").hidden = true;
      return;
    }
    const pedido: Pedido = { codigo, quem: quem.value.trim() || "alguém da família", esperado: $<HTMLInputElement>("esperado").value.trim() || undefined, valorEsperado: lerValor($<HTMLInputElement>("valor-esperado").value), mensagem: $<HTMLTextAreaElement>("mensagem").value.trim() || undefined, em: new Date().toISOString() };
    $("qr-imagem").innerHTML = qrSvg(linkDoPedido(location.href, pedido));
    $("qr-pedido").hidden = false;
  });

  ligarLeitura();
}

/** Botões de ler o código pela câmera ou por uma foto/print, com aviso claro quando não dá. */
function ligarLeitura() {
  const codigo = $<HTMLTextAreaElement>("codigo");
  const erro = $("erro-camera");
  const caixa = $("camera-caixa");
  const video = $<HTMLVideoElement>("camera");
  const botaoCamera = $<HTMLButtonElement>("ler-qr");
  const leitura = criarLeituraCamera();
  const colocar = (texto: string) => {
    codigo.value = texto;
    erro.textContent = "";
    $("erro-pedir").textContent = "";
    codigo.dispatchEvent(new Event("input"));
    codigo.scrollIntoView({ block: "center" });
  };
  const fechar = () => { leitura.fechar(); caixa.hidden = true; botaoCamera.hidden = !cameraDisponivel(); };
  if (cameraDisponivel()) {
    botaoCamera.hidden = false;
    botaoCamera.addEventListener("click", async () => {
      erro.textContent = "";
      caixa.hidden = false;
      botaoCamera.hidden = true;
      caixa.scrollIntoView({ block: "center" });
      try {
        await leitura.abrir(video, (lido) => { fechar(); colocar(lido); });
      } catch (e) {
        fechar();
        erro.textContent = motivoCamera(e);
      }
    });
    $("fechar-camera").addEventListener("click", fechar);
    addEventListener("hashchange", () => leitura.fechar());
  }
  const arquivo = $<HTMLInputElement>("arquivo-foto");
  $("ler-foto").addEventListener("click", () => { erro.textContent = ""; arquivo.value = ""; arquivo.click(); });
  arquivo.addEventListener("change", async () => {
    const f = arquivo.files?.[0];
    if (!f) return;
    erro.textContent = "Lendo a imagem…";
    try {
      const lido = await lerDeArquivo(f);
      if (lido) colocar(lido);
      else erro.textContent = "Não achei um QR Code nem um código de barras nessa imagem. Tente uma foto mais de perto, sem reflexo, ou cole o código.";
    } catch {
      erro.textContent = "Não consegui ler essa imagem. Tente outra foto ou cole o código.";
    }
  });
}

/** Mostra recebedor, valor, alertas e a recomendação. Usado por quem confere e por quem confere sozinho. */
function preencherAnalise(codigo: string, esperado: string | undefined, valorEsperado: number | undefined, ids: { rec: string; dados: string; alertas: string }, extras: [string, string][] = [], mensagem?: string) {
  const rec = recomendacao(codigo, esperado, valorEsperado, mensagem);
  const caixa = $(ids.rec);
  caixa.className = `caixa ${rec.nivel}`;
  caixa.textContent = rec.texto;

  const r = conferir(codigo);
  const linhas: [string, string][] = [];
  if (r.tipo === "pix") {
    const x = r.resultado;
    linhas.push(["Tipo", x.tipo === "dinamico" ? "Pix de cobrança" : "Pix"], ["Recebedor", x.nomeRecebedor ?? "não informado"], ["Cidade", x.cidade ?? "—"], ["Valor", moeda(x.valor)]);
    if (x.chave) linhas.push(["Chave", `${x.chave}, ${descricaoTipoChave[x.tipoChave ?? "desconhecida"]}`]);
  } else {
    const b = r.resultado;
    linhas.push(["Tipo", b.tipo === "bancario" ? "Boleto" : "Conta / tributo"], ["Banco", b.banco ? `${b.banco.codigo} ${b.banco.nome ?? ""}` : b.segmento ?? "—"], ["Valor", moeda(b.valor)]);
    if (b.vencimento) linhas.push(["Vencimento", b.vencimento.toLocaleDateString("pt-BR", { timeZone: "UTC" })]);
  }
  if (esperado) linhas.push(["Acha que é para", esperado]);
  if (valorEsperado) linhas.push(["Valor que esperava", moeda(valorEsperado)]);
  linhas.push(...extras);
  const sinais = mensagem ? sinaisDeGolpe(mensagem) : [];
  // links dentro da mensagem: só entram os que levantam suspeita
  for (const l of mensagem ? linksNaMensagem(mensagem) : []) {
    const r = conferirLink(l);
    for (const a of r.alertas) if (a.nivel !== "info") sinais.push({ ...a, mensagem: `Link ${r.dominio ?? l}: ${a.mensagem}` });
  }
  if (mensagem) linhas.push(["Mensagem recebida", mensagem]);
  $(ids.dados).innerHTML = linhas.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  $(ids.alertas).innerHTML = [...sinais, ...r.resultado.alertas].map((a) => `<li>${esc(a.mensagem)}</li>`).join("");
}

function telaConferir(p: Pedido) {
  mostrar("tela-conferir");
  $("titulo-conferir").textContent = `${p.quem} pediu sua ajuda antes de pagar`;
  preencherAnalise(p.codigo, p.esperado, p.valorEsperado, { rec: "recomendacao", dados: "dados", alertas: "alertas" }, [["Pedido em", new Date(p.em).toLocaleString("pt-BR")]], p.mensagem);
  ligarOuvir("ouvir", "recomendacao", "alertas");

  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-veredito]")) {
    b.addEventListener("click", () => abrirWhatsApp(linkWhatsApp(mensagemResposta(b.dataset.veredito as Veredito, p)), b.parentElement!));
  }
}

function telaTreino() {
  mostrar("tela-treino");
  let i = 0;
  let acertos = 0;
  const mostrarCaso = () => {
    const c = CASOS[i];
    $("treino-contador").textContent = `Situação ${i + 1} de ${CASOS.length}`;
    $("treino-situacao").textContent = c.situacao;
    preencherAnalise(c.codigo, c.esperado, undefined, { rec: "treino-rec", dados: "treino-dados", alertas: "treino-alertas" });
    $("treino-botoes").hidden = false;
    $("treino-resposta").hidden = true;
    $("treino-proximo").hidden = true;
  };
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-pagaria]")) {
    b.addEventListener("click", () => {
      const r = corrigir(CASOS[i], b.dataset.pagaria === "sim");
      if (r.acertou) acertos++;
      const caixa = $("treino-resposta");
      caixa.className = `caixa ${r.acertou ? "ok" : "perigo"}`;
      caixa.textContent = r.texto;
      caixa.hidden = false;
      $("treino-botoes").hidden = true;
      const prox = $("treino-proximo");
      prox.textContent = i + 1 < CASOS.length ? "Próxima situação" : "Ver resultado";
      prox.hidden = false;
      prox.focus();
    });
  }
  $("treino-proximo").addEventListener("click", () => {
    if (++i < CASOS.length) return mostrarCaso();
    $("treino-situacao").textContent = `Você acertou ${acertos} de ${CASOS.length}. Na vida real, na dúvida, pergunte para a família antes de pagar.`;
    for (const id of ["treino-rec", "treino-dados", "treino-alertas"]) $(id).innerHTML = "";
    $("treino-rec").className = "";
    $("treino-resposta").hidden = true;
    $("treino-proximo").hidden = true;
  });
  mostrarCaso();
}

function telaPalavra() {
  mostrar("tela-palavra");
  const alvo = $("palavra");
  alvo.textContent = sortearPalavra();
  $("palavra-dicas").innerHTML = DICAS.map((d) => `<li>${esc(d)}</li>`).join("");
  $("palavra-outra").addEventListener("click", () => {
    alvo.textContent = sortearPalavra();
    $<HTMLInputElement>("palavra-propria").value = "";
  });
  $("palavra-propria").addEventListener("input", (e) => {
    const texto = (e.target as HTMLInputElement).value;
    const ok = palavraValida(texto);
    $("palavra-erro").textContent = texto && !ok ? "Use pelo menos 6 letras, sem números." : "";
    if (ok) alvo.textContent = ok;
  });
  $("palavra-imprimir").addEventListener("click", () => print());
}

function telaSocorro() {
  mostrar("tela-socorro");
  const lista = (tipo: Parameters<typeof passos>[0]) => ($("socorro-passos").innerHTML = passos(tipo).map((p) => `<li>${esc(p)}</li>`).join(""));
  lista("pix");
  const agora = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  $<HTMLInputElement>("socorro-quando").value = agora;
  $("socorro-gerar").addEventListener("click", () => {
    const r = relato({
      codigo: $<HTMLTextAreaElement>("socorro-codigo").value.trim() || undefined,
      quando: $<HTMLInputElement>("socorro-quando").value || agora,
      valorPago: lerValor($<HTMLInputElement>("socorro-valor").value),
      comoFoi: $<HTMLTextAreaElement>("socorro-como").value,
    });
    if (r.tipo === "boleto") lista("boleto");
    const caixa = $("socorro-relato");
    caixa.textContent = r.texto;
    caixa.hidden = false;
    $("socorro-copiar").hidden = false;
  });
  $("socorro-copiar").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("socorro-relato").textContent ?? "");
    $("socorro-copiar").textContent = "Copiado";
  });
}

function telaLink() {
  mostrar("tela-link");
  const conferirAgora = () => {
    const texto = $<HTMLInputElement>("link-texto").value;
    if (!texto.trim()) return;
    const r = conferirLink(texto);
    const pior = r.alertas.some((a) => a.nivel === "perigo") ? "perigo" : r.oficial ? "ok" : "atencao";
    const titulo = { perigo: "Não clique: é golpe.", ok: "Endereço oficial.", atencao: "Cuidado." }[pior];
    $("link-resultado").innerHTML = `<div class="caixa ${pior}"><p><strong>${titulo}</strong>${r.dominio ? ` Site: ${esc(r.dominio)}` : ""}</p>
      <ul>${r.alertas.map((a) => `<li>${esc(a.mensagem)}</li>`).join("")}</ul></div>`;
  };
  $("link-conferir").addEventListener("click", conferirAgora);
  $("link-texto").addEventListener("keydown", (e) => { if ((e as KeyboardEvent).key === "Enter") conferirAgora(); });
}

function telaNumero() {
  mostrar("tela-numero");
  const NOMES = { celular: "Celular do Brasil", fixo: "Telefone fixo do Brasil", estrangeiro: "Número de fora do Brasil", central: "Central de atendimento", telemarketing: "Telemarketing", pago: "Número pago", invalido: "Número estranho" };
  const conferirAgora = () => {
    const texto = $<HTMLInputElement>("numero-texto").value;
    if (!texto.trim()) return;
    const r = conferirTelefone(texto);
    const pior = r.alertas.some((a) => a.nivel === "perigo") ? "perigo" : r.alertas.some((a) => a.nivel === "atencao") ? "atencao" : "ok";
    $("numero-resultado").innerHTML = `<div class="caixa ${pior}"><p><strong>${NOMES[r.tipo]}</strong> · ${esc(r.numero)}</p>
      <ul>${r.alertas.map((a) => `<li>${esc(a.mensagem)}</li>`).join("")}</ul></div>`;
  };
  $("numero-conferir").addEventListener("click", conferirAgora);
  $("numero-texto").addEventListener("keydown", (e) => { if ((e as KeyboardEvent).key === "Enter") conferirAgora(); });
}

function telaProtecao() {
  mostrar("tela-protecao");
  const CHAVE = "neto:protecao";
  const ler = (): string[] => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? "[]"); } catch { return []; } };
  const feitos = new Set(ler());
  $("protecao-lista").innerHTML = AJUSTES.map(
    (a) => `<li><label><input type="checkbox" data-ajuste="${a.id}" ${feitos.has(a.id) ? "checked" : ""}> <strong>${esc(a.titulo)}</strong></label>
      <p>${esc(a.como)}</p><p class="opc">${esc(a.porque)}</p></li>`,
  ).join("");
  const atualizar = () => ($("protecao-progresso").textContent = progresso([...feitos]).texto);
  for (const c of document.querySelectorAll<HTMLInputElement>("[data-ajuste]")) {
    c.addEventListener("change", () => {
      if (c.checked) feitos.add(c.dataset.ajuste!);
      else feitos.delete(c.dataset.ajuste!);
      localStorage.setItem(CHAVE, JSON.stringify([...feitos]));
      atualizar();
    });
  }
  atualizar();
  $("lembrete-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const erro = $("lembrete-erro");
    try {
      const ics = lembreteIcs({
        dia: Number($<HTMLInputElement>("lembrete-dia").value),
        hora: $<HTMLInputElement>("lembrete-hora").value,
        inicio: new Date(),
        quem: $<HTMLInputElement>("lembrete-quem").value,
      });
      erro.hidden = true;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      a.download = "revisao-da-familia.ics";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      erro.textContent = (err as Error).message;
      erro.hidden = false;
    }
  });
}

function telaApp() {
  mostrar("tela-app");
  $("app-form").innerHTML = PERGUNTAS_APP.map(
    (p) => `<fieldset class="contato"><legend>${esc(p.texto)}</legend>
      <label class="sim-nao"><input type="radio" name="${p.id}" value="sim"> Sim</label>
      <label class="sim-nao"><input type="radio" name="${p.id}" value="nao"> Não</label></fieldset>`,
  ).join("");
  $("app-passos").innerHTML = SE_JA_INSTALOU.map((p) => `<li>${esc(p)}</li>`).join("");
  const atualizar = () => {
    const sim = PERGUNTAS_APP.filter((p) => document.querySelector<HTMLInputElement>(`input[name=${p.id}][value=sim]`)?.checked).map((p) => p.id);
    const r = avaliarApp(sim, $<HTMLInputElement>("app-nome").value);
    $("app-resultado").innerHTML = `<div class="caixa ${r.golpe ? "perigo" : "ok"}"><p><strong>${esc(r.titulo)}</strong></p>
      ${r.alertas.length ? `<ul>${r.alertas.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}</div>`;
  };
  $("app-form").addEventListener("change", atualizar);
  $("app-nome").addEventListener("change", atualizar);
}

/** Perguntas de sim ou não com resultado ao vivo (oferta de trabalho, INSS). */
function telaSinais(
  tela: string,
  perguntas: { id: string; texto: string; alerta?: string }[],
  passos: string[],
  avaliar: (sim: string[]) => { nivel: string; titulo: string; alertas: string[] },
) {
  mostrar(`tela-${tela}`);
  $(`${tela}-form`).innerHTML = perguntas.map(
    (p) => `<fieldset class="contato"><legend>${esc(p.texto)}</legend>
      <label class="sim-nao"><input type="radio" name="${p.id}" value="sim"> Sim</label>
      <label class="sim-nao"><input type="radio" name="${p.id}" value="nao"> Não</label>
      <p class="alerta-aqui" id="${tela}-alerta-${p.id}" hidden></p></fieldset>`,
  ).join("");
  $(`${tela}-passos`).innerHTML = passos.map((p) => `<li>${esc(p)}</li>`).join("");
  $(`${tela}-form`).addEventListener("change", (e) => {
    // o resultado fica embaixo e no celular sai da tela: o aviso da pergunta aparece logo abaixo dela
    const marcado = e.target as HTMLInputElement;
    const pergunta = perguntas.find((p) => p.id === marcado.name);
    const aqui = document.getElementById(`${tela}-alerta-${marcado.name}`);
    if (aqui && pergunta?.alerta) {
      aqui.hidden = marcado.value !== "sim";
      aqui.textContent = marcado.value === "sim" ? `${pergunta.alerta} O que fazer está no fim da página.` : "";
    }
    const sim = perguntas.filter((p) => document.querySelector<HTMLInputElement>(`#${tela}-form input[name=${p.id}][value=sim]`)?.checked).map((p) => p.id);
    const r = avaliar(sim);
    $(`${tela}-resultado`).innerHTML = `<div class="caixa ${r.nivel}"><p><strong>${esc(r.titulo)}</strong></p>
      ${r.alertas.length ? `<ul>${r.alertas.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}</div>`;
  });
}

function telaTrabalho() {
  telaSinais("trabalho", PERGUNTAS_TRABALHO, PASSOS_TRABALHO, avaliarTrabalho);
}

function telaLeilao() {
  telaSinais("leilao", PERGUNTAS_LEILAO, PASSOS_LEILAO, avaliarLeilao);
}

function telaCentral() {
  telaSinais("central", PERGUNTAS_CENTRAL, PASSOS_CENTRAL, avaliarCentral);
}

function telaEngano() {
  telaSinais("engano", PERGUNTAS_ENGANO, PASSOS_ENGANO, avaliarEngano);
}

function telaVenda() {
  telaSinais("venda", PERGUNTAS_VENDA, PASSOS_VENDA, avaliarVenda);
}

function telaEmprestimo() {
  telaSinais("emprestimo", PERGUNTAS_EMPRESTIMO, PASSOS_EMPRESTIMO, avaliarEmprestimo);
}

function telaMotoboy() {
  telaSinais("motoboy", PERGUNTAS_MOTOBOY, PASSOS_MOTOBOY, avaliarMotoboy);
}

function telaAmor() {
  telaSinais("amor", PERGUNTAS_AMOR, PASSOS_AMOR, avaliarAmor);
}

function telaInss() {
  telaSinais("inss", PERGUNTAS_INSS, PASSOS_INSS, avaliarInss);
}

function telaCompra() {
  mostrar("tela-compra");
  $("compra-form").innerHTML = PERGUNTAS_COMPRA.map(
    (p) => `<fieldset class="contato"><legend>${esc(p.texto)}</legend>
      <label class="sim-nao"><input type="radio" name="${p.id}" value="sim"> Sim</label>
      <label class="sim-nao"><input type="radio" name="${p.id}" value="nao"> Não</label></fieldset>`,
  ).join("");
  $("compra-passos").innerHTML = PASSOS_COMPRA.map((p) => `<li>${esc(p)}</li>`).join("");
  $("compra-form").addEventListener("change", () => {
    const sim = PERGUNTAS_COMPRA.filter((p) => document.querySelector<HTMLInputElement>(`input[name=${p.id}][value=sim]`)?.checked).map((p) => p.id);
    const r = avaliarCompra(sim);
    $("compra-resultado").innerHTML = `<div class="caixa ${r.nivel}"><p><strong>${esc(r.titulo)}</strong></p>
      ${r.alertas.length ? `<ul>${r.alertas.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}</div>`;
  });
}

function telaCartilha() {
  mostrar("tela-cartilha");
  const c = cartilha();
  const passo = (p: Passo, i: number) =>
    `<li class="passo-c"><span class="desenho">${ICONES[p.icone]}</span><span><span class="cab-c"><span class="num-c">${i + 1}</span><strong>${esc(p.curto)}</strong></span><span class="texto-c">${esc(p.texto)}</span></span></li>`;
  $("cartilha").innerHTML = `<header class="topo-c"><span class="escudo">${ESCUDO}</span><div>
      <h1>${esc(c.titulo)}</h1>
      <p class="subtitulo-c">Confere Pix</p></div>
      <p class="lema">Recebeu mensagem pedindo dinheiro? <strong>Pare, confira e pergunte antes de pagar.</strong></p></header>
    <ol class="sinais">${c.sinais
      .map(
        (s) => `<li class="sinal-c"><span class="desenho">${ICONES[s.icone]}</span><div>
          <strong>${esc(s.titulo)}</strong>
          <span class="balao" aria-label="Exemplo de mensagem">“${esc(s.exemplo)}”</span>
          <span class="porque">${esc(s.porque)}</span></div></li>`,
      )
      .join("")}</ol>
    <div class="faixas">
      <section class="faixa duvida"><h2>Na dúvida</h2><ol>${c.passosDuvida.map(passo).join("")}</ol></section>
      <section class="faixa caiu"><h2>Se caiu no golpe</h2><ol>${c.passosSeCaiu.map(passo).join("")}</ol></section>
    </div>
    <p class="rodape-c"><span>Pode imprimir, copiar e distribuir à vontade.</span><span>Pergunta pro Neto · Confere Pix</span></p>`;
  // O nome do arquivo salvo em PDF vem do título da página.
  const imprimir = () => {
    const antes = document.title;
    document.title = "Cartilha Confere Pix - golpe por mensagem";
    addEventListener("afterprint", () => (document.title = antes), { once: true });
    print();
  };
  $("cartilha-pdf").addEventListener("click", imprimir);
  $("cartilha-imprimir").addEventListener("click", imprimir);
  $("cartilha-copiar").addEventListener("click", async () => {
    await navigator.clipboard.writeText(cartilhaTexto());
    $("cartilha-copiar").textContent = "Copiado";
  });
}

/**
 * No computador, cada tela vira duas colunas: título e explicação à esquerda, o que fazer à direita.
 * Aqui só separamos o começo da tela (rótulo, título e subtítulo) do resto; o CSS decide o layout,
 * e no celular tudo continua numa coluna só, na mesma ordem.
 */
function organizarColunas() {
  for (const s of document.querySelectorAll<HTMLElement>("main > section")) {
    if (s.id === "tela-cartilha" || s.id === "tela-erro") continue;
    const filhos = [...s.children] as HTMLElement[];
    const n = s.id === "tela-inicio" ? 1 : filhos.findIndex((f) => !(f.matches("h1, p.sub, p.rotulo")));
    if (n <= 0) continue;
    const cabeca = document.createElement("header");
    cabeca.className = "cabeca";
    const corpo = document.createElement("div");
    corpo.className = "corpo";
    cabeca.append(...filhos.slice(0, n));
    corpo.append(...filhos.slice(n));
    s.append(cabeca, corpo);
    s.classList.add("duas-colunas");
  }
}

function iniciar() {
  organizarColunas();
  ligarLetraMaior();
  $("apagar-dados").addEventListener("click", () => {
    if (!confirm("Apagar nomes, telefones e preferências salvos neste aparelho?")) return;
    localStorage.clear();
    location.reload();
  });
  if (location.hash === "#treino") return telaTreino();
  if (location.hash === "#palavra") return telaPalavra();
  if (location.hash === "#socorro") return telaSocorro();
  if (location.hash === "#cartilha") return telaCartilha();
  if (location.hash === "#link") return telaLink();
  if (location.hash === "#numero") return telaNumero();
  if (location.hash === "#protecao") return telaProtecao();
  if (location.hash === "#compra") return telaCompra();
  if (location.hash === "#app") return telaApp();
  if (location.hash === "#trabalho") return telaTrabalho();
  if (location.hash === "#inss") return telaInss();
  if (location.hash === "#amor") return telaAmor();
  if (location.hash === "#motoboy") return telaMotoboy();
  if (location.hash === "#emprestimo") return telaEmprestimo();
  if (location.hash === "#venda") return telaVenda();
  if (location.hash === "#engano") return telaEngano();
  if (location.hash === "#central") return telaCentral();
  if (location.hash === "#leilao") return telaLeilao();
  if (location.hash.startsWith("#p=")) {
    try {
      const p = decodificar(location.hash);
      conferir(p.codigo);
      telaConferir(p);
    } catch (e) {
      mostrar("tela-erro");
      $("erro-link").textContent = (e as Error).message;
    }
  } else if (location.hash === "#pagar") {
    telaPedir();
  } else {
    mostrar("tela-inicio");
    ligarBusca();
  }
}

/** Filtra os cartões da tela inicial pelo que a pessoa escreve. */
function ligarBusca() {
  const campo = document.getElementById("procurar") as HTMLInputElement | null;
  if (!campo) return;
  const cartoes = [...document.querySelectorAll<HTMLAnchorElement>("#tela-inicio .cartao-opcao")];
  const vazio = $("procurar-vazio");
  campo.addEventListener("input", () => {
    let n = 0;
    for (const c of cartoes) {
      const ok = combina(c.textContent ?? "", campo.value);
      c.hidden = !ok;
      if (ok) n++;
    }
    vazio.textContent = n
      ? campo.value.trim() ? `${n === 1 ? "1 situação" : `${n} situações`} com essa palavra.` : ""
      : "Nada com essa palavra. Apague e toque numa das situações, ou peça ajuda a alguém de confiança.";
  });
}

// Links internos (#treino, voltar) trocam só o hash: recarrega para começar a tela do zero.
window.addEventListener("hashchange", () => location.reload());
iniciar();
