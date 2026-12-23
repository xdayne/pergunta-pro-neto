import { conferir, conferirLink, conferirTelefone, descricaoTipoChave, linksNaMensagem, sinaisDeGolpe } from "../conferencia/index.js";
import qrcode from "qrcode-generator";
import { CASOS, corrigir } from "../treino.js";
import { DICAS, palavraValida, sortearPalavra } from "../palavra.js";
import { passos, relato } from "../socorro.js";
import { cartilha, cartilhaTexto, type Passo } from "../cartilha.js";
import { ESCUDO, ICONES } from "./icones.js";
import { AJUSTES, progresso } from "../protecao.js";
import { avaliarCompra, PASSOS_COMPRA, PERGUNTAS_COMPRA } from "../compra.js";
import { aceitarLeitura, contatosValidos, decodificar, lerValor, type Contato, linkDoPedido, linkWhatsApp, mensagemPedido, mensagemResposta, recomendacao, type Pedido, type Veredito } from "../pedido.js";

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

/** Mostra o erro do código e leva a pessoa de volta para a caixa, sem ela precisar procurar. */
function erroCodigo() {
  $("erro-pedir").textContent = "Não reconheci esse código. Copie o Pix inteiro ou digite todos os números do boleto, e tente de novo.";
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
  const salvos: Contato[] = JSON.parse(localStorage.getItem("contatos") ?? "null") ?? [{ nome: "", telefone: localStorage.getItem("telefone") ?? "" }];
  salvos.forEach((c, i) => {
    if (!campos[i]) return;
    campos[i].nome.value = c.nome;
    campos[i].tel.value = c.telefone;
  });
  if (!quem.value) $<HTMLDetailsElement>("config").open = true;
  ligarAjudasDoPedido(campos);

  $("perguntar").addEventListener("click", () => {
    const codigo = $<HTMLTextAreaElement>("codigo").value.trim();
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
    const enviar = (telefone?: string) => window.open(linkWhatsApp(mensagemPedido(pedido, link), telefone), "_blank", "noopener");
    if (contatos.length <= 1) {
      enviar(contatos[0]?.telefone ?? campos[0].tel.value);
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
    const codigo = $<HTMLTextAreaElement>("codigo").value.trim();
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
    const codigo = $<HTMLTextAreaElement>("codigo").value.trim();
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

  // Leitura com a câmera onde o navegador oferece BarcodeDetector (Chrome no Android):
  // QR Code do Pix e código de barras do boleto impresso (formato ITF).
  type Leitor = { detect(v: HTMLVideoElement): Promise<{ rawValue: string; format: string }[]> };
  const Detector = (window as unknown as {
    BarcodeDetector?: { new (o: object): Leitor; getSupportedFormats?(): Promise<string[]> };
  }).BarcodeDetector;
  if (Detector && navigator.mediaDevices) {
    const botao = $("ler-qr");
    botao.hidden = false;
    botao.addEventListener("click", async () => {
      const video = $<HTMLVideoElement>("camera");
      const dica = $("dica-camera");
      const suportados = (await Detector.getSupportedFormats?.().catch(() => [])) ?? [];
      const formatos = ["qr_code", "itf"].filter((f) => !suportados.length || suportados.includes(f));
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      video.srcObject = stream;
      video.hidden = false;
      dica.hidden = false;
      await video.play();
      const det = new Detector({ formats: formatos });
      const ler = async () => {
        const leituras = await det.detect(video).catch(() => []);
        const ok = leituras.map((l) => aceitarLeitura(l.format, l.rawValue)).find(Boolean);
        if (ok) {
          $<HTMLTextAreaElement>("codigo").value = ok;
          for (const t of stream.getTracks()) t.stop();
          video.hidden = true;
          dica.hidden = true;
          $("erro-pedir").textContent = "";
          $("codigo").dispatchEvent(new Event("input"));
          return;
        }
        requestAnimationFrame(ler);
      };
      ler();
    });
  }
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
    if (x.chave) linhas.push(["Chave", `${x.chave} (${descricaoTipoChave[x.tipoChave ?? "desconhecida"]})`]);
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
    b.addEventListener("click", () => window.open(linkWhatsApp(mensagemResposta(b.dataset.veredito as Veredito, p)), "_blank", "noopener"));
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
    `<li class="passo-c"><span class="desenho">${ICONES[p.icone]}</span><span><strong><span class="num-c">${i + 1}</span> ${esc(p.curto)}</strong><span>${esc(p.texto)}</span></span></li>`;
  $("cartilha").innerHTML = `<header class="topo-c"><span class="escudo">${ESCUDO}</span><div>
      <h1>${esc(c.titulo)}</h1>
      <p class="subtitulo-c">Confere Pix</p>
      <p class="lema">Recebeu mensagem pedindo dinheiro? <strong>Pare, confira e pergunte antes de pagar.</strong></p></div></header>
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
    <p class="opc rodape-c">Pode imprimir e distribuir à vontade. Pergunta pro Neto, código aberto.</p>`;
  $("cartilha-imprimir").addEventListener("click", () => print());
  $("cartilha-copiar").addEventListener("click", async () => {
    await navigator.clipboard.writeText(cartilhaTexto());
    $("cartilha-copiar").textContent = "Copiado";
  });
}

function iniciar() {
  ligarLetraMaior();
  $("apagar-dados").addEventListener("click", () => {
    if (!confirm("Apagar nomes, telefones e preferências salvos neste celular?")) return;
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
  }
}

// Links internos (#treino, voltar) trocam só o hash: recarrega para começar a tela do zero.
window.addEventListener("hashchange", () => location.reload());
iniciar();
