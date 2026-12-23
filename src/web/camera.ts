/**
 * Leitura de QR Code (Pix) e de código de barras de boleto (ITF), pela câmera ou por uma foto/print.
 *
 * Usa o leitor do próprio navegador quando existe (Chrome no Android lê QR Code e código de barras).
 * Nos outros (iPhone, Firefox, computador), carrega na hora um leitor de QR Code que roda dentro da
 * página (jsQR), servido pelo próprio site: nada da imagem sai do aparelho.
 */
import { aceitarLeitura } from "../pedido.js";

type Fonte = HTMLCanvasElement;
interface Leitor { detect(fonte: Fonte): Promise<{ rawValue: string; format: string }[]> }
type ClasseLeitor = { new (o: { formats: string[] }): Leitor; getSupportedFormats?(): Promise<string[]> };

const FORMATOS = ["qr_code", "itf"];
let leitorPronto: Promise<Leitor> | null = null;

/** O leitor nativo, se ele lê QR Code; senão o leitor embutido (baixado só quando a pessoa pede). */
function obterLeitor(): Promise<Leitor> {
  leitorPronto ??= (async () => {
    const Nativo = (window as unknown as { BarcodeDetector?: ClasseLeitor }).BarcodeDetector;
    if (Nativo) {
      const suportados = (await Nativo.getSupportedFormats?.().catch(() => [] as string[])) ?? [];
      if (suportados.includes("qr_code")) return new Nativo({ formats: FORMATOS.filter((f) => suportados.includes(f)) });
    }
    const { default: jsQR } = await import("jsqr");
    return {
      async detect(c: HTMLCanvasElement) {
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx || !c.width || !c.height) return [];
        const img = ctx.getImageData(0, 0, c.width, c.height);
        const r = jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
        return r?.data ? [{ rawValue: r.data, format: "qr_code" }] : [];
      },
    };
  })();
  leitorPronto.catch(() => { leitorPronto = null; });
  return leitorPronto;
}

export const cameraDisponivel = () => !!navigator.mediaDevices?.getUserMedia && window.isSecureContext;

/** Mensagem simples para cada motivo comum de a câmera não abrir. */
export function motivoCamera(e: unknown): string {
  const nome = (e as { name?: string })?.name;
  if (nome === "NotAllowedError" || nome === "SecurityError")
    return "O celular não deixou abrir a câmera. Toque no cadeado ao lado do endereço do site, permita a câmera e tente de novo. Ou use “Ler de uma foto ou print”.";
  if (nome === "NotFoundError" || nome === "OverconstrainedError")
    return "Não encontrei câmera neste aparelho. Use “Ler de uma foto ou print” ou cole o código.";
  if (nome === "NotReadableError" || nome === "AbortError")
    return "A câmera está sendo usada por outro aplicativo. Feche o outro aplicativo e tente de novo.";
  return "Não consegui abrir a câmera. Use “Ler de uma foto ou print” ou cole o código.";
}

const escolher = (leituras: { rawValue: string; format: string }[]) =>
  leituras.map((l) => aceitarLeitura(l.format, l.rawValue)).find(Boolean) ?? null;

export interface Leitura {
  /** Abre a câmera e chama `achou` com o código assim que ler. */
  abrir(video: HTMLVideoElement, achou: (codigo: string) => void): Promise<void>;
  fechar(): void;
}

export function criarLeituraCamera(): Leitura {
  let stream: MediaStream | null = null;
  let ativo = false;
  let video: HTMLVideoElement | null = null;
  const fechar = () => {
    ativo = false;
    for (const t of stream?.getTracks() ?? []) t.stop();
    stream = null;
    if (video) video.srcObject = null;
  };
  return {
    fechar,
    async abrir(v, achou) {
      fechar();
      video = v;
      // Pede a câmera antes de baixar o leitor, para a pergunta de permissão vir logo depois do toque.
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      v.srcObject = stream;
      v.muted = true;
      await v.play();
      ativo = true;
      const leitor = await obterLeitor();
      const quadro = document.createElement("canvas");
      const ctx = quadro.getContext("2d", { willReadFrequently: true });
      const ler = async () => {
        if (!ativo) return;
        if (v.readyState >= 2 && v.videoWidth && ctx) {
          const e = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight));
          quadro.width = Math.round(v.videoWidth * e);
          quadro.height = Math.round(v.videoHeight * e);
          ctx.drawImage(v, 0, 0, quadro.width, quadro.height);
          const ok = escolher(await leitor.detect(quadro).catch(() => []));
          if (ok && ativo) { fechar(); achou(ok); return; }
        }
        setTimeout(ler, 180);
      };
      ler();
    },
  };
}

/** Lê o código de uma foto ou print (por exemplo, a imagem do QR Code que chegou no WhatsApp). */
export async function lerDeArquivo(arquivo: File): Promise<string | null> {
  const leitor = await obterLeitor();
  const img = await createImageBitmap(arquivo);
  // Foto grande demais deixa a leitura lenta; 1600px no lado maior basta para um QR Code.
  const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * escala);
  c.height = Math.round(img.height * escala);
  c.getContext("2d", { willReadFrequently: true })!.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return escolher(await leitor.detect(c));
}
