/**
 * Quem digita o boleto à mão erra a contagem: pula um bloco, repete outro. Em vez de só dizer
 * "não reconheci", contar os números e dizer quantos faltam ou sobram leva direto ao erro.
 */
export function dicaDigitos(texto: string): string | null {
  if (/[a-z]/i.test(texto)) return null;
  const n = texto.replace(/\D/g, "").length;
  if (n < 30 || n > 52 || [44, 47, 48].includes(n)) return null;
  const alvo = n < 47 ? 47 : 48;
  const dif = Math.abs(alvo - n);
  return (
    `Contei ${n} números. A linha do boleto tem 47 (ou 48, nas contas de água, luz e telefone). ` +
    `${n < alvo ? `Parece que falt${dif === 1 ? "a 1 número" : `am ${dif} números`}` : `Parece que sobr${dif === 1 ? "a 1 número" : `am ${dif} números`}`}: confira bloco por bloco.`
  );
}
