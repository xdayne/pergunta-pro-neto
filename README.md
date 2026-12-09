# Confere Pix

Confira um Pix "copia e cola" ou a linha digitável de um boleto **antes de pagar**: veja quem recebe, o valor, o banco, o vencimento e sinais de golpe. Tudo roda no seu navegador; nenhum dado sai do aparelho.

![Confere Pix detectando um Pix adulterado](docs/pix-adulterado.png)

## Por que existe

Golpes com Pix ou boleto falso atingiram **24 milhões de brasileiros**, com prejuízo de quase **R$ 29 bilhões** e perda média de R$ 1.198 por vítima ([Datafolha/Fórum Brasileiro de Segurança Pública](https://fastcompanybrasil.com/money/golpes-com-pix-e-boletos-falsos-atingem-24-milhoes-no-brasil/)). Muitos golpes pegam um código legítimo e trocam o recebedor ou o valor. O Confere Pix lê o código do jeito que o banco lê e aponta o que não bate.

## O que ele verifica

**Pix (BR Code)**

- Recebedor, cidade, valor, chave e tipo de chave (CPF, CNPJ, e-mail, telefone ou aleatória).
- Código de verificação (CRC16): se alguém editou o texto do Pix, o CRC deixa de bater.
- Pix dinâmico: mostra o servidor que vai entregar a cobrança.
- Alertas: chave de pessoa física, valor em branco, recebedor diferente de quem você espera.

**Boleto**

- Boleto bancário (47 dígitos) e contas de consumo e tributos (48 dígitos), ou o código de barras (44 dígitos).
- Dígitos verificadores de cada campo e o DV geral.
- Banco emissor, valor e vencimento, já considerando o reinício do fator de vencimento em 22/02/2025.
- Alertas: dígitos que não conferem, boleto vencido, banco fora da lista dos principais.

## Usar no navegador

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal, cole o código e pronto. Para gerar o site estático: `npm run build:site` (saída em `site/`). Para publicar no GitHub Pages: deixe o repositório público, ative Pages em Settings → Pages → Source: GitHub Actions e rode o workflow `Publicar site`.

## Usar como biblioteca

```ts
import { conferir, analisarPix, analisarBoleto } from "confere-pix";

const r = conferir("00020126580014br.gov.bcb.pix...");
if (r.tipo === "pix") {
  console.log(r.resultado.nomeRecebedor, r.resultado.valor, r.resultado.crcValido);
  for (const alerta of r.resultado.alertas) console.log(alerta.nivel, alerta.mensagem);
}
```

| Função | O que faz |
| --- | --- |
| `conferir(texto)` | Detecta se é Pix ou boleto e analisa |
| `analisarPix(texto)` | Lê um BR Code e devolve dados e alertas |
| `analisarBoleto(linha, hoje?)` | Lê linha digitável ou código de barras |
| `gerarPix({ chave, nome, cidade, valor? })` | Gera um Pix estático válido |
| `tipoDeChave(chave)` | Identifica o tipo de chave Pix |
| `dvCnpjOk(cnpj)` | Valida CNPJ, inclusive o novo formato alfanumérico |

## Testes

```bash
npm test          # Vitest
npm run typecheck # TypeScript estrito
```

Os testes usam o exemplo oficial do Manual de Padrões para Iniciação do Pix, do Banco Central, e um boleto real do Banco do Brasil, além de casos adulterados.

## Limites

- O Confere Pix não consulta o banco nem o DICT; ele confere a estrutura do código. Sempre confira o nome do recebedor no app do seu banco antes de confirmar.
- No Pix dinâmico, nome e valor finais vêm do servidor do recebedor, depois da leitura.

## Estrutura

```
src/
  pix.ts      leitura do BR Code (TLV + CRC16)
  boleto.ts   linha digitável, DVs módulo 10/11, fator de vencimento
  chave.ts    tipo de chave Pix, CPF e CNPJ alfanumérico
  web/        interface (Vite, sem framework)
tests/        Vitest
```

## Licença

MIT
