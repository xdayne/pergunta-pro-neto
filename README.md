# Pergunta pro Neto

Recebeu um Pix ou boleto e ficou na dúvida? Com um toque, a pessoa manda para alguém de confiança da família, que vê na hora **para quem o dinheiro vai, quanto e se há sinal de golpe**, e responde "pode pagar", "não pague" ou "vou te ligar".

Sem cadastro, sem senha e **sem servidor**: o pedido viaja dentro do próprio link do WhatsApp e nada fica guardado em lugar nenhum.

| Quem pede | Quem confere |
| --- | --- |
| ![Tela de pedido](docs/pedir.png) | ![Tela do familiar com alerta de golpe](docs/familiar.png) |

## Por que existe

- **62%** das pessoas com 60 anos ou mais têm competências digitais abaixo do básico, e o medo de golpes afasta os idosos de bancos e serviços digitais ([Anatel/Unesco, out/2026](https://consumidormoderno.com.br/inclusao-idosos-anatel-unesco-diagnostico/)).
- Golpes com Pix e boleto falso atingiram **24 milhões** de brasileiros, com prejuízo de quase **R$ 29 bilhões** ([Datafolha/FBSP](https://fastcompanybrasil.com/money/golpes-com-pix-e-boletos-falsos-atingem-24-milhoes-no-brasil/)).

Muitos idosos já fazem isso: ligam para um filho ou neto antes de pagar. O app transforma esse hábito num fluxo rápido e seguro, em que o familiar recebe a análise pronta em vez de uma foto borrada.

## Como funciona

```
Idosa cola o Pix ──► app confere o código ──► link com o pedido no #hash ──► WhatsApp do familiar
                                                                                      │
Idosa recebe "NÃO PAGUE!" ◄── WhatsApp ◄── familiar toca em "Não pague" ◄── app mostra o alerta
```

1. **Quem pede** cola o Pix "copia e cola" ou a linha do boleto (ou lê o QR Code com a câmera, no Android) e diz, se souber, para quem acha que está pagando.
2. O app gera uma mensagem de WhatsApp com um resumo ("Pix para Joao Silva, R$ 187,40") e um link.
3. **Quem confere** abre o link e vê recebedor, valor, banco, vencimento e os alertas do [Confere Pix](https://github.com/xdayne/confere-pix): código adulterado (CRC), chave de pessoa física, boleto vencido, dígitos que não conferem e, principalmente, **recebedor diferente de quem a pessoa esperava**.
4. Um toque responde pelo WhatsApp.

### Privacidade

- O pedido fica no fragmento `#` do link, que o navegador **não envia** para o servidor que hospeda a página.
- Nome e WhatsApp do familiar ficam salvos só no aparelho de quem pede (localStorage).
- O site é estático: pode ser hospedado no GitHub Pages sem banco de dados.

### Acessibilidade

Fonte de 20 px, botões com no mínimo 64 px de altura, cores com contraste alto e linguagem sem termos técnicos. Auditado com o [Acessível](https://github.com/xdayne/acessivel): nota 100/100.

## Rodar

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # site estático em site/
npm test           # testes de unidade e de ponta a ponta (se houver Chrome)
npm run typecheck
```

O teste de ponta a ponta abre o site num Chrome de verdade, faz o pedido como a idosa, abre o link como o familiar, confere que o alerta de golpe aparece e que a resposta "NÃO PAGUE!" sai pronta para o WhatsApp.

## Estrutura

```
src/
  pedido.ts       pedido no link (base64url), mensagens, recomendação
  conferencia/    leitura de Pix e boleto (copiado do Confere Pix)
  web/            interface (sem framework)
tests/
  pedido.test.ts        unidade
  fluxo.e2e.test.ts     ponta a ponta com puppeteer
```

## Próximos passos

- [ ] Bot de WhatsApp Business para receber a resposta dentro do app.
- [ ] Modo "conta de confiança": vários familiares, o primeiro que responder vale.
- [ ] Ler foto de boleto impresso (OCR do código de barras).
- [ ] Parceria com cooperativas de crédito e associações de aposentados.

## Licença

MIT
