/**
 * Modo treino: situações inventadas, com códigos Pix e boleto gerados aqui mesmo, para a pessoa
 * praticar reconhecer golpe sem risco. Nenhum código daqui leva dinheiro a ninguém de verdade:
 * as chaves são de exemplo (CPF e CNPJ de teste, que passam no dígito verificador).
 */
import { gerarPix } from "./conferencia/index.js";

export interface Caso {
  id: string;
  situacao: string;
  esperado?: string;
  codigo: string;
  golpe: boolean; // a resposta certa é "não pagaria"
  nivelEsperado: "perigo" | "atencao" | "ok"; // o que o app mostra (garantido por teste)
  licao: string;
}

export const CASOS: Caso[] = [
  {
    id: "conta-de-luz-cpf",
    situacao: "Chegou no WhatsApp: \"Sua conta de luz vence hoje. Pague pelo Pix abaixo para não ter o corte.\"",
    esperado: "Conta de luz",
    codigo: gerarPix({ chave: "52998224725", nome: "Joao Silva", cidade: "RECIFE", valor: 187.4 }),
    golpe: true,
    nivelEsperado: "perigo",
    licao:
      "O dinheiro iria para uma pessoa (Joao Silva, chave CPF), não para a companhia de energia. Empresa recebe em CNPJ, " +
      "com o nome dela. E ameaça de corte \"hoje\" é pressa de golpista.",
  },
  {
    id: "conta-de-luz-cnpj",
    situacao: "Você abriu o aplicativo da companhia de energia e copiou o Pix da sua conta do mês.",
    esperado: "Energia Paulista",
    codigo: gerarPix({ chave: "11222333000181", nome: "ENERGIA PAULISTA SA", cidade: "SAO PAULO", valor: 187.4 }),
    golpe: false,
    nivelEsperado: "ok",
    licao:
      "Aqui bate: o recebedor é a empresa, com CNPJ, e você mesmo pegou o código no aplicativo oficial. " +
      "Mesmo assim, confira o valor com a sua conta antes de confirmar.",
  },
  {
    id: "numero-novo",
    situacao:
      "Mensagem de um número desconhecido: \"Oi vó, troquei de número. Preciso pagar um boleto urgente, me faz um Pix?\"",
    esperado: "Meu neto",
    codigo: gerarPix({ chave: "52998224725", nome: "Carlos Mendes", cidade: "SAO PAULO", valor: 950 }),
    golpe: true,
    nivelEsperado: "perigo",
    licao:
      "É o golpe do \"número novo\". O nome do recebedor nem é o do seu neto. Ligue para o número antigo dele, " +
      "ou faça uma pergunta que só ele saberia, antes de qualquer Pix.",
  },
];

export function corrigir(caso: Caso, pagaria: boolean): { acertou: boolean; texto: string } {
  const acertou = pagaria !== caso.golpe;
  const abre = acertou ? "Acertou!" : caso.golpe ? "Cuidado: era golpe." : "Esse era seguro.";
  return { acertou, texto: `${abre} ${caso.licao}` };
}
