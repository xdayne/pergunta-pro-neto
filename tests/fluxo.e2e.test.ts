import { existsSync } from "node:fs";
import puppeteer, { type Browser, type ElementHandle } from "puppeteer-core";
import { type PreviewServer, preview } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { analisarBoleto, gerarPix } from "../src/conferencia/index.js";

const chrome = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium"].find((c) => c && existsSync(c));
const BASE = "http://localhost:4174/";
const PAGAR = `${BASE}#pagar`;

describe.skipIf(!chrome || !existsSync("site/index.html"))("fluxo completo no navegador", () => {
  let servidor: PreviewServer;
  let navegador: Browser;

  beforeAll(async () => {
    servidor = await preview({ preview: { port: 4174, strictPort: true }, logLevel: "silent" });
    navegador = await puppeteer.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  }, 30_000);

  afterAll(async () => {
    await navegador?.close();
    await servidor?.close();
  });

  it("o início mostra o que aconteceu em cartões grandes e leva ao pedido", async () => {
    const p = await navegador.newPage();
    await p.goto(BASE);
    expect(await p.$eval("#tela-inicio", (e) => (e as HTMLElement).hidden)).toBe(false);
    expect(await p.$$eval("#tela-inicio .cartao-opcao", (c) => c.length)).toBe(14);
    await Promise.all([p.waitForNavigation(), p.click('a[href="#pagar"]')]);
    await p.waitForSelector("#tela-pedir:not([hidden])");
    const golpe = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
    await p.type("#codigo", golpe);
    expect(await p.$eval("#codigo-ok", (e) => e.textContent)).toContain("é um Pix");
  }, 30_000);

  it("idosa pede, familiar vê o alerta e responde 'não pague'", async () => {
    const golpe = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
    const pagina = await navegador.newPage();
    await pagina.goto(PAGAR);
    await pagina.evaluate(() => {
      (window as unknown as { abertos: string[] }).abertos = [];
      window.open = ((url: string) => { (window as unknown as { abertos: string[] }).abertos.push(url); return null; }) as typeof window.open;
    });
    await pagina.type("#codigo", golpe);
    await pagina.type("#esperado", "Conta de luz");
    await pagina.type("#quem", "Vó Maria");
    await pagina.type("#telefone", "11988887777");
    await pagina.click("#perguntar");
    const [whats] = await pagina.evaluate(() => (window as unknown as { abertos: string[] }).abertos);
    expect(whats).toMatch(/^https:\/\/wa\.me\/5511988887777\?text=/);
    const texto = decodeURIComponent(whats.split("text=")[1]);
    const link = texto.match(/https?:\/\/\S+/)![0];
    expect(link).toContain("#p=");

    const familiar = await navegador.newPage();
    await familiar.goto(link);
    await familiar.evaluate(() => {
      (window as unknown as { abertos: string[] }).abertos = [];
      window.open = ((url: string) => { (window as unknown as { abertos: string[] }).abertos.push(url); return null; }) as typeof window.open;
    });
    expect(await familiar.$eval("#titulo-conferir", (e) => e.textContent)).toBe("Vó Maria pediu sua ajuda antes de pagar");
    expect(await familiar.$eval("#recomendacao", (e) => e.className)).toContain("perigo");
    expect(await familiar.$eval("#recomendacao", (e) => e.textContent)).toContain("Joao Silva");
    if (process.env.SCREENSHOTS) await familiar.screenshot({ path: "docs/familiar.png", fullPage: true });
    await familiar.click("[data-veredito=nao]");
    const [resposta] = await familiar.evaluate(() => (window as unknown as { abertos: string[] }).abertos);
    expect(decodeURIComponent(resposta)).toContain("NÃO PAGUE!");
  }, 30_000);

  it("quem tem pressa confere sozinho e vê o alerta na hora", async () => {
    const golpe = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
    const p = await navegador.newPage();
    await p.setViewport({ width: 420, height: 900, deviceScaleFactor: 2 });
    await p.goto(PAGAR);
    await p.type("#codigo", golpe);
    await p.type("#esperado", "Conta de luz");
    await p.click("#conferir-eu");
    expect(await p.$eval("#resultado-proprio", (e) => (e as HTMLElement).hidden)).toBe(false);
    expect(await p.$eval("#recomendacao-propria", (e) => e.className)).toContain("perigo");
    expect(await p.$eval("#dados-proprios", (e) => e.textContent)).toContain("Joao Silva");
    if (process.env.SCREENSHOTS) {
      await p.$eval("#resultado-proprio", (e) => e.scrollIntoView());
      await p.screenshot({ path: "docs/conferir.png" });
    }
  }, 30_000);

  it("mostra QR Code com o link do pedido", async () => {
    const pix = gerarPix({ chave: "11222333000181", nome: "Energia Paulista SA", cidade: "SAO PAULO", valor: 187.4 });
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    await p.type("#codigo", pix);
    await p.click("#mostrar-qr");
    expect(await p.$eval("#qr-pedido", (e) => (e as HTMLElement).hidden)).toBe(false);
    expect(await p.$$eval("#qr-imagem svg", (e) => e.length)).toBe(1);
  }, 30_000);

  it("contraste alto liga sozinho se o celular pede, e a escolha fica lembrada", async () => {
    const p = await navegador.newPage();
    await p.emulateMediaFeatures([{ name: "prefers-contrast", value: "more" }]);
    await p.goto(PAGAR);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    const fundo = () => p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    expect(await fundo()).toBe("rgb(0, 0, 0)");
    expect(await p.$eval("#contraste", (e) => e.getAttribute("aria-pressed"))).toBe("true");
    await p.click("#contraste");
    expect(await fundo()).toBe("rgb(246, 244, 239)");
    await p.emulateMediaFeatures([{ name: "prefers-contrast", value: "no-preference" }]);
    await p.reload();
    expect(await fundo()).toBe("rgb(246, 244, 239)");
    await p.click("#contraste");
    await p.reload();
    expect(await fundo()).toBe("rgb(0, 0, 0)");
    await p.evaluate(() => localStorage.clear());
    await p.close();
  });

  it("letra maior fica lembrada e o resultado pode ser ouvido", async () => {
    const golpe = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
    const p = await navegador.newPage();
    await p.evaluateOnNewDocument(() => {
      (window as unknown as { falado: string[] }).falado = [];
      speechSynthesis.speak = (u: SpeechSynthesisUtterance) => void (window as unknown as { falado: string[] }).falado.push(`${u.lang}|${u.text}`);
    });
    await p.goto(PAGAR);
    const tamanho = () => p.evaluate(() => getComputedStyle(document.documentElement).fontSize);
    expect(await tamanho()).toBe("20px");
    await p.click("#letra-maior");
    expect(await tamanho()).toBe("26px");
    await p.reload();
    expect(await tamanho()).toBe("26px");
    expect(await p.$eval("#letra-maior", (e) => e.getAttribute("aria-pressed"))).toBe("true");

    await p.type("#codigo", golpe);
    await p.type("#esperado", "Conta de luz");
    await p.click("#conferir-eu");
    await p.click("#ouvir-proprio");
    const falado = await p.evaluate(() => (window as unknown as { falado: string[] }).falado);
    expect(falado).toHaveLength(1);
    expect(falado[0]).toMatch(/^pt-BR\|/);
    expect(falado[0].length).toBeGreaterThan(30);
  }, 30_000);

  it("lê o código de barras do boleto com a câmera, ignorando leitura torta", async () => {
    const barras = analisarBoleto("00190500954014481606906809350314337370000000100").codigoDeBarras;
    const p = await navegador.newPage();
    await p.evaluateOnNewDocument((barras: string) => {
      let n = 0;
      (window as unknown as { BarcodeDetector: unknown }).BarcodeDetector = class {
        static async getSupportedFormats() { return ["qr_code", "itf", "ean_13"]; }
        async detect() {
          n++;
          return n < 3 ? [{ format: "itf", rawValue: barras.slice(2) }] : [{ format: "itf", rawValue: barras }];
        }
      };
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement("canvas");
        c.getContext("2d")!.fillRect(0, 0, 10, 10);
        return c.captureStream();
      };
    }, barras);
    await p.goto(PAGAR);
    expect(await p.$eval("#ler-qr", (e) => (e as HTMLElement).hidden)).toBe(false);
    await p.click("#ler-qr");
    await p.waitForFunction(() => (document.getElementById("codigo") as HTMLTextAreaElement).value.length === 44);
    expect(await p.$eval("#codigo", (e) => (e as HTMLTextAreaElement).value)).toBe(barras);
    expect(await p.$eval("#camera-caixa", (e) => (e as HTMLElement).hidden)).toBe(true);
    expect(await p.$eval("#camera", (e) => (e as HTMLVideoElement).srcObject)).toBeNull();
    await p.click("#conferir-eu");
    expect(await p.$eval("#dados-proprios", (e) => e.textContent)).toContain("Banco do Brasil");
  }, 30_000);

  it("com duas pessoas de confiança, escolhe para quem perguntar e lembra dos contatos", async () => {
    const pix = gerarPix({ chave: "11222333000181", nome: "Energia Paulista SA", cidade: "SAO PAULO", valor: 187.4 });
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.evaluate(() => {
      (window as unknown as { abertos: string[] }).abertos = [];
      window.open = ((url: string) => { (window as unknown as { abertos: string[] }).abertos.push(url); return null; }) as typeof window.open;
    });
    await p.type("#codigo", pix);
    await p.type("#quem", "Vó Maria");
    await p.type("#nome-1", "Neto João");
    await p.type("#telefone", "11988887777");
    await p.type("#nome-2", "Filha Ana");
    await p.type("#telefone-2", "21966665555");
    await p.click("#perguntar");
    expect(await p.evaluate(() => (window as unknown as { abertos: string[] }).abertos.length)).toBe(0);
    expect(await p.$$eval("#botoes-contato button", (b) => b.map((x) => x.textContent))).toEqual(["Perguntar para Neto João", "Perguntar para Filha Ana"]);
    await p.click("#botoes-contato button:nth-child(2)");
    const [url] = await p.evaluate(() => (window as unknown as { abertos: string[] }).abertos);
    expect(url).toMatch(/^https:\/\/wa\.me\/5521966665555\?text=/);
    await p.reload();
    expect(await p.$eval("#telefone-2", (e) => (e as HTMLInputElement).value)).toBe("21966665555");
  }, 30_000);

  it("apagar o que ficou salvo limpa os contatos deste celular", async () => {
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    await p.evaluate(() => localStorage.setItem("contatos", JSON.stringify([{ nome: "Ana", telefone: "11999998888" }])));
    p.on("dialog", (d) => void d.accept());
    await Promise.all([p.waitForNavigation(), p.click("#apagar-dados")]);
    expect(await p.evaluate(() => localStorage.length)).toBe(0);
  }, 30_000);

  it("contatos guardados quebrados não travam a tela do pedido", async () => {
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    await p.evaluate(() => localStorage.setItem("contatos", "{quebrado"));
    await p.reload();
    expect(await p.$eval("#perguntar", (e) => (e as HTMLElement).offsetParent !== null)).toBe(true);
    expect(await p.$eval("#nome-1", (e) => (e as HTMLInputElement).value)).toBe("");
  }, 30_000);

  it("campos das pessoas de confiança não puxam o nome e o telefone de quem usa o celular", async () => {
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    const valores = await p.$$eval("#nome-1, #telefone, #nome-2, #telefone-2, #nome-3, #telefone-3", (l) => l.map((e) => e.getAttribute("autocomplete")));
    expect(valores).toEqual(["off", "off", "off", "off", "off", "off"]);
  });

  it("treino: mostra a situação, corrige a resposta e dá o placar", async () => {
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    await p.click('footer a[href="#treino"]');
    await p.waitForFunction(() => !(document.getElementById("tela-treino") as HTMLElement).hidden);
    expect(await p.$eval("#treino-rec", (e) => e.className)).toContain("perigo");
    await p.click('[data-pagaria="sim"]');
    expect(await p.$eval("#treino-resposta", (e) => e.textContent)).toMatch(/^Cuidado: era golpe/);
    await p.click("#treino-proximo");
    await p.click('[data-pagaria="sim"]');
    expect(await p.$eval("#treino-resposta", (e) => e.textContent)).toMatch(/^Acertou!/);
    await p.click("#treino-proximo");
    await p.click('[data-pagaria="nao"]');
    await p.click("#treino-proximo");
    expect(await p.$eval("#treino-situacao", (e) => e.textContent)).toContain("Você acertou 2 de 3");
  }, 30_000);

  it("link quebrado mostra tela de erro amigável", async () => {
    const p = await navegador.newPage();
    await p.goto(`${BASE}#p=quebrado`);
    expect(await p.$eval("#tela-erro", (e) => (e as HTMLElement).hidden)).toBe(false);
  });
  it("cartilha impressa: cada sinal com desenho e balão, e cabe em duas colunas no papel", async () => {
    const p = await navegador.newPage();
    await p.goto(`${BASE}#cartilha`);
    await p.waitForSelector("#cartilha .sinal-c");
    expect(await p.$$eval("#cartilha .sinal-c", (l) => l.filter((e) => e.querySelector("svg") && e.querySelector(".balao")).length)).toBe(8);
    expect(await p.$$eval("#cartilha .passo-c svg", (l) => l.length)).toBe(6);
    expect(await p.$eval("#cartilha .subtitulo-c", (e) => e.textContent)).toBe("Confere Pix");
    expect(await p.$eval("#cartilha-pdf", (e) => e.textContent)).toContain("Salvar em PDF");
    await p.evaluate(() => { (window as unknown as { titulos: string[] }).titulos = []; window.print = () => { (window as unknown as { titulos: string[] }).titulos.push(document.title); }; });
    await p.click("#cartilha-pdf");
    expect(await p.evaluate(() => (window as unknown as { titulos: string[] }).titulos[0])).toBe("Cartilha Confere Pix - golpe por mensagem");
    await p.emulateMediaType("print");
    expect(await p.$eval("#tela-cartilha .nao-imprimir", (e) => getComputedStyle(e).display)).toBe("none");
    const colunas = await p.$eval("#cartilha .sinais", (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
    expect(colunas).toBe(2);
    // No papel a cartilha usa a largura toda da folha e cabe numa página A4.
    const pdf = await p.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true });
    expect(Buffer.from(pdf).toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length).toBe(1);
  }, 30_000);

  it("com os cabeçalhos do site no ar, a câmera é permitida e aparecem os dois jeitos de ler", async () => {
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    expect(await p.evaluate(() => (document as unknown as { featurePolicy?: { allowsFeature(f: string): boolean } }).featurePolicy?.allowsFeature("camera"))).toBe(true);
    expect(await p.$eval("#ler-foto", (e) => (e as HTMLElement).hidden)).toBe(false);
  }, 30_000);

  it("lê o Pix de um print do QR Code", async () => {
    const pix = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    const campo = (await p.$("#arquivo-foto")) as ElementHandle<HTMLInputElement>;
    await campo!.uploadFile("tests/qr-pix.png");
    await p.waitForFunction(() => (document.getElementById("codigo") as HTMLTextAreaElement).value.length > 0, { timeout: 15_000 });
    expect(await p.$eval("#codigo", (e) => (e as HTMLTextAreaElement).value)).toBe(pix);
    expect(await p.$eval("#codigo-ok", (e) => e.textContent)).toContain("é um Pix");
  }, 30_000);

  it("só a chave Pix ou número incompleto: explica em vez de abrir o WhatsApp errado", async () => {
    const pix = gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 });
    const p = await navegador.newPage();
    await p.goto(PAGAR);
    await p.evaluate(() => {
      localStorage.clear();
      (window as unknown as { abertos: string[] }).abertos = [];
      window.open = ((url: string) => { (window as unknown as { abertos: string[] }).abertos.push(url); return null; }) as typeof window.open;
    });
    await p.type("#codigo", "529.982.247-25");
    await p.click("#conferir-eu");
    expect(await p.$eval("#erro-pedir", (e) => e.textContent)).toContain("só a chave Pix");
    await p.$eval("#codigo", (e) => ((e as HTMLTextAreaElement).value = ""));
    await p.type("#codigo", `Segue o pix:\n${pix.slice(0, 40)}\n${pix.slice(40)}`);
    expect(await p.$eval("#codigo-ok", (e) => e.textContent)).toContain("é um Pix");
    await p.$eval("#config", (e) => ((e as HTMLDetailsElement).open = true));
    await p.type("#telefone", "98888-7777");
    await p.click("#perguntar");
    expect(await p.$eval("#erro-pedir", (e) => e.textContent)).toContain("incompleto");
    expect(await p.evaluate(() => (window as unknown as { abertos: string[] }).abertos.length)).toBe(0);
    await p.$eval("#telefone", (e) => ((e as HTMLInputElement).value = ""));
    await p.type("#telefone", "(11) 98888-7777");
    await p.click("#perguntar");
    const [url] = await p.evaluate(() => (window as unknown as { abertos: string[] }).abertos);
    expect(url).toMatch(/^https:\/\/wa\.me\/5511988887777\?text=/);
    expect(await p.$eval(".reserva-whats a", (a) => (a as HTMLAnchorElement).href)).toBe(url);
  }, 30_000);

  it("no computador: topo, conteúdo e rodapé alinhados, e a tela em duas colunas", async () => {
    const p = await navegador.newPage();
    await p.setViewport({ width: 1366, height: 900 });
    await p.goto(BASE);
    const [marca, conteudo, rodape] = await p.evaluate(() => [".marca", "#tela-inicio .hero", ".rodape-alerta"].map((s) => Math.round(document.querySelector(s)!.getBoundingClientRect().left)));
    expect(conteudo).toBe(marca);
    expect(rodape).toBe(marca);
    expect(await p.$eval("#tela-inicio", (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length)).toBe(2);
  }, 30_000);
  it("texto corrido justificado, com hifenização, e o cartão da palavra-senha continua centralizado", async () => {
    const p = await navegador.newPage();
    await p.goto(BASE + "#pagar");
    const [alinha, hifen] = await p.$eval("#tela-pedir .passos > li p", (e) => [getComputedStyle(e).textAlign, getComputedStyle(e).hyphens]);
    expect(alinha).toBe("justify");
    expect(hifen).toBe("auto");
    const p2 = await navegador.newPage();
    await p2.goto(BASE + "#palavra");
    await p2.waitForSelector(".cartao-palavra p");
    const centro = await p2.$$eval(".cartao-palavra p", (ps) => ps.map((e) => getComputedStyle(e).textAlign));
    for (const c of centro) expect(c).toBe("center");
  }, 30_000);
});
