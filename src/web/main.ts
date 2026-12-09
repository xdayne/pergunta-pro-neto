import { conferir, descricaoTipoChave } from "../conferencia/index.js";
import { decodificar, linkDoPedido, linkWhatsApp, mensagemPedido, mensagemResposta, recomendacao, type Pedido, type Veredito } from "../pedido.js";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (t: string) => { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; };
const moeda = (v?: number) => (v === undefined ? "a definir" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));

function mostrar(id: string) {
  for (const s of document.querySelectorAll("main > section")) (s as HTMLElement).hidden = s.id !== id;
}

function telaPedir() {
  mostrar("tela-pedir");
  const quem = $<HTMLInputElement>("quem");
  const tel = $<HTMLInputElement>("telefone");
  quem.value = localStorage.getItem("quem") ?? "";
  tel.value = localStorage.getItem("telefone") ?? "";
  if (!quem.value) $<HTMLDetailsElement>("config").open = true;

  $("perguntar").addEventListener("click", () => {
    const codigo = $<HTMLTextAreaElement>("codigo").value.trim();
    const erro = $("erro-pedir");
    erro.textContent = "";
    try {
      conferir(codigo);
    } catch {
      erro.textContent = "Não reconheci esse código. Copie o Pix inteiro ou digite todos os números do boleto.";
      return;
    }
    localStorage.setItem("quem", quem.value.trim());
    localStorage.setItem("telefone", tel.value.trim());
    const pedido: Pedido = { codigo, quem: quem.value.trim() || "alguém da família", esperado: $<HTMLInputElement>("esperado").value.trim() || undefined, em: new Date().toISOString() };
    const link = linkDoPedido(location.href, pedido);
    window.open(linkWhatsApp(mensagemPedido(pedido, link), tel.value), "_blank", "noopener");
  });

  // Leitura de QR Code com a câmera, onde o navegador oferece BarcodeDetector (Chrome no Android)
  const Detector = (window as unknown as { BarcodeDetector?: new (o: object) => { detect(v: HTMLVideoElement): Promise<{ rawValue: string }[]> } }).BarcodeDetector;
  if (Detector && navigator.mediaDevices) {
    const botao = $("ler-qr");
    botao.hidden = false;
    botao.addEventListener("click", async () => {
      const video = $<HTMLVideoElement>("camera");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      const det = new Detector({ formats: ["qr_code"] });
      const ler = async () => {
        const [r] = await det.detect(video).catch(() => []);
        if (r?.rawValue) {
          $<HTMLTextAreaElement>("codigo").value = r.rawValue;
          for (const t of stream.getTracks()) t.stop();
          video.hidden = true;
          return;
        }
        requestAnimationFrame(ler);
      };
      ler();
    });
  }
}

function telaConferir(p: Pedido) {
  mostrar("tela-conferir");
  $("titulo-conferir").textContent = `${p.quem} pediu sua ajuda antes de pagar`;
  const rec = recomendacao(p.codigo, p.esperado);
  const caixa = $("recomendacao");
  caixa.className = `caixa ${rec.nivel}`;
  caixa.textContent = rec.texto;

  const r = conferir(p.codigo);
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
  if (p.esperado) linhas.push(["Acha que é para", p.esperado]);
  linhas.push(["Pedido em", new Date(p.em).toLocaleString("pt-BR")]);
  $("dados").innerHTML = linhas.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  $("alertas").innerHTML = r.resultado.alertas.map((a) => `<li>${esc(a.mensagem)}</li>`).join("");

  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-veredito]")) {
    b.addEventListener("click", () => window.open(linkWhatsApp(mensagemResposta(b.dataset.veredito as Veredito, p)), "_blank", "noopener"));
  }
}

function iniciar() {
  if (location.hash.startsWith("#p=")) {
    try {
      const p = decodificar(location.hash);
      conferir(p.codigo);
      telaConferir(p);
    } catch (e) {
      mostrar("tela-erro");
      $("erro-link").textContent = (e as Error).message;
    }
  } else {
    telaPedir();
  }
}

iniciar();
