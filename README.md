# Pergunta pro Neto

**Use agora:** https://xdayne.github.io/pergunta-pro-neto/

> Este repositório junta dois projetos: o **Confere Pix** (o motor que lê Pix e boleto e aponta sinais de golpe)
> e o **Pergunta pro Neto** (o app que leva essa conferência para a família). O histórico dos dois foi mantido.

**Experimente no celular:** https://pergunta-pro-neto.palco-hj44eb.workers.dev (o modo treino está no rodapé).

Recebeu um Pix ou boleto e ficou na dúvida? Com um toque, a pessoa manda para alguém de confiança da família, que vê na hora **para quem o dinheiro vai, quanto e se há sinal de golpe**, e responde "pode pagar", "não pague" ou "vou te ligar".

Sem cadastro, sem senha e **sem servidor**: o pedido viaja dentro do próprio link do WhatsApp e nada fica guardado em lugar nenhum.

Também dá para **conferir sozinho, na hora**: o app mostra para quem o dinheiro vai e os alertas antes de qualquer envio. E, se a pessoa de confiança estiver do lado, o app mostra um **QR Code** do pedido para ela abrir no próprio celular.

**Modo treino** (`#treino`, link no rodapé): três situações inventadas (a "conta de luz" que vai para um CPF, a conta verdadeira no app da companhia e o golpe do "número novo") com códigos gerados no próprio app. A pessoa responde "pagaria ou não", vê o que o app mostra e aprende o porquê. Bom para oficinas em centros de convivência e UBS. Nenhum código do treino leva dinheiro a ninguém.

**Caí no golpe, e agora?** (`#socorro`): quando o golpe já aconteceu, as primeiras horas decidem. A página mostra os passos em ordem: ligar para o banco e pedir a devolução pelo **MED do Pix** (Mecanismo Especial de Devolução do Banco Central, em até 80 dias), anotar o protocolo, fazer o B.O. pela delegacia eletrônica, guardar prints e desconfiar de quem oferece "recuperar" o dinheiro. Ela também monta o relato pronto para ler ao banco ou colar no B.O., com recebedor, chave, valor e horário tirados do próprio código. No boleto, que não tem MED, os passos mudam.

**Palavra-senha da família** (`#palavra`): o golpe do "filho em apuro" e do "troquei de número" chega antes da cobrança. O app sorteia uma palavra combinada (um bicho e uma coisa, como "jabuti pamonha", com sorteio criptográfico) ou aceita a da família, e gera um cartão para imprimir e deixar perto do telefone: quem pedir dinheiro em nome da família tem que saber dizer a palavra. Nada fica guardado.

**Fácil para quem tem dificuldade com o celular**: a primeira tela pergunta "O que aconteceu?" e mostra cartões grandes ("Me pediram um Pix ou boleto", "Chegou um link estranho", "Um número que não conheço me ligou", "Caí num golpe"), em vez de esconder as ferramentas no rodapé. O pedido vem em dois passos numerados, com botão **📋 Colar o código**, aviso na hora quando o código foi entendido e um botão grande de voltar em todas as telas.

Feito para quem enxerga pouco: o botão **A+ Letra maior** aumenta o app inteiro (e fica lembrado), o **◐ Contraste alto** troca para fundo preto com letras brancas e amarelas, bom para baixa visão e para sol forte na tela (liga sozinho quando o celular já está configurado para mais contraste), e o **🔊 Ouvir o resultado** lê em voz alta para quem o dinheiro vai e os alertas.

| Quem pede | Conferir sozinho | Quem confere |
| --- | --- | --- |
| ![Tela de pedido](docs/pedir.png) | ![Conferência na hora com alerta](docs/conferir.png) | ![Tela do familiar com alerta de golpe](docs/familiar.png) |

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

1. **Quem pede** cola o Pix "copia e cola" ou a linha do boleto (ou aponta a câmera: lê o QR Code do Pix em qualquer celular ou computador, e no Android também o **código de barras do boleto impresso**, descartando leituras tortas pelo dígito verificador; ou escolhe uma **foto ou print do QR Code** que chegou no WhatsApp). O app aceita o código do jeito que ele chega: com quebra de linha no meio, dentro de uma mensagem ou com acento no nome. Se a pessoa colar só a chave Pix (CPF, celular, e-mail), o app explica por que a chave sozinha não basta e diz, se souber, para quem acha que está pagando e quanto. Se o código cobrar mais do que a pessoa esperava (o golpe do boleto com valor trocado), o app acende o alerta vermelho.
   Também dá para **colar a mensagem que veio junto** (SMS, WhatsApp). O app procura, sem IA e sem nada sair do celular, os sinais clássicos de golpe: "troquei de número", ameaça de bloqueio ou corte, pressa, pedido de senha ou código, taxa para liberar prêmio, link encurtado, falsa central de segurança e pedido de segredo. Cada sinal vem explicado em uma frase; dois juntos acendem o vermelho, mesmo que o código em si esteja certo.
2. O app gera uma mensagem de WhatsApp (o número da família ganha o 55 do Brasil sozinho, e um número incompleto é avisado na hora) com um resumo ("Pix para Joao Silva, R$ 187,40") e um link.
3. **Quem confere** abre o link e vê recebedor, valor, banco, vencimento e os alertas do Confere Pix: código adulterado (CRC), chave de pessoa física, boleto vencido, dígitos que não conferem e, principalmente, **recebedor diferente de quem a pessoa esperava**.
4. Um toque responde pelo WhatsApp.

### Privacidade

- O pedido fica no fragmento `#` do link, que o navegador **não envia** para o servidor que hospeda a página.
- Nome e WhatsApp do familiar ficam salvos só no aparelho de quem pede (localStorage).
- O site é estático: pode ser hospedado no GitHub Pages sem banco de dados.

### Acessibilidade

Fonte de 20 px, botões com no mínimo 64 px de altura, cores com contraste alto e linguagem sem termos técnicos. Auditado com o [Acessível](https://github.com/xdayne/acessivel): nota 100/100.

## O motor: Confere Pix (`src/conferencia/`)

Lê o código do jeito que o banco lê e aponta o que não bate. Muitos golpes pegam um código legítimo e trocam o recebedor ou o valor.

**Pix (BR Code)**

- Recebedor, cidade, valor, chave e tipo de chave (CPF, CNPJ, e-mail, telefone ou aleatória).
- Código de verificação (CRC16): se alguém editou o texto do Pix, o CRC deixa de bater.
- Pix dinâmico: mostra o servidor que vai entregar a cobrança.
- Alertas: chave de pessoa física, valor em branco, recebedor diferente de quem a pessoa espera.

**Boleto**

- Boleto bancário (47 dígitos), contas de consumo e tributos (48 dígitos) ou código de barras (44 dígitos).
- Dígitos verificadores de cada campo e o DV geral.
- Banco emissor, valor e vencimento, já considerando o reinício do fator de vencimento em 22/02/2025.
- Alertas: dígitos que não conferem, boleto vencido, banco fora da lista dos principais.

**Limites:** o motor não consulta o banco nem o DICT; ele confere a estrutura do código. No Pix dinâmico, nome e valor finais vêm do servidor do recebedor. Sempre confira o nome no app do banco antes de confirmar.

### Usar como biblioteca

`npm run build:lib` gera `dist-lib/` com tipos.

```ts
import { conferir } from "pergunta-pro-neto";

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

Os testes do motor usam o exemplo oficial do Manual de Padrões para Iniciação do Pix, do Banco Central, e um boleto real do Banco do Brasil, além de casos adulterados.

## Esse link é de verdade? (`#link`)

Cola o link que chegou e o app diz, sem abrir o site, se é o endereço oficial do banco ou do governo ou se imita
um (`caixa-gov.com`, `itau-seguranca.net`, `gov.br.consulta-cpf.com`). Também pega os truques de endereço: `@` antes
do site, endereço só com números, letras de outro alfabeto disfarçadas, link encurtado e falta de `https`. Os links
que vêm dentro da mensagem colada no pedido passam pela mesma conferência (`src/conferencia/link.ts`). Link falso é
a porta de entrada do golpe do boleto e da "regularização do CPF".

## Quem está ligando? (`#numero`)

Cola o número que ligou ou mandou mensagem. O app não descobre de quem é (isso só a operadora sabe), mas aponta
número de fora do Brasil (o "troquei de número" do WhatsApp), DDD que não existe, central 0800/4004 "do banco"
(o número na tela pode ser falsificado), telemarketing 0303 e número pago 0500/0900 (`src/conferencia/telefone.ts`).

## Pediram para instalar um app? (`#app`)

É o golpe da central falsa: alguém liga "do banco" e pede para instalar um app de "segurança" ou "atualização". A tela
faz 5 perguntas (alguém pediu? está na linha? veio de link e não da loja? pede Acessibilidade ou para aparecer sobre
outros apps? quer ver a tela?) e confere o nome do app numa lista de apps de acesso remoto (AnyDesk, TeamViewer,
RustDesk e outros). Qualquer sinal dá "Não instale. Desligue a ligação." Embaixo vem o que fazer se já instalou.
Regras em `src/app.ts`.

## Oferta de trabalho ou renda extra (`#trabalho`)

Sete perguntas para o golpe da tarefa paga ("ganhe para curtir vídeos") e do falso emprego: cobraram para começar?
pediram depósito para liberar ganhos? pediram senha ou foto do documento antes da entrevista? chegou de número
desconhecido? promete muito por pouco? a vaga existe no site da empresa? A regra é a mesma da tela de compra (um
sinal grave ou três de atenção dão "Não aceite"), agora em `avaliarSinais` (`src/compra.ts`). Perguntas em
`src/trabalho.ts`.

## Ligaram dizendo que é do banco (`#central`)

O golpe da falsa central é o mais comum entre os idosos: alguém liga como "segurança do banco", fala de uma compra
suspeita e, com nome, CPF e fim do cartão vazados, pede o código do SMS, a senha, um app para "proteger" a conta ou
um Pix para uma "conta segura". Seis perguntas mostram o risco na hora, e os passos ensinam a desligar e ligar você
mesmo para o número do verso do cartão.

## Achei um leilão barato na internet (`#leilao`)

Sites falsos de leilão copiam o nome de leiloeiros reais e aparecem em anúncio pago nas redes, com carro ou moto pela
metade do preço. O dinheiro vai para a conta de outra pessoa, não há edital nem visitação, e o "lote fecha hoje".
Seis perguntas mostram o risco, e os passos ensinam a conferir a matrícula do leiloeiro na Junta Comercial do estado
(em SP, a JUCESP) e se a conta do pagamento está no nome dele.

## Me mandaram um Pix "por engano" (`#engano`)

O golpista diz que mandou um Pix por engano e pede de volta, mas para outra chave: se o Pix original veio de conta
de vítima, ele ainda é contestado pelo MED e a pessoa perde duas vezes. Outras vezes o "comprovante" é falso e nada
caiu. Cinco perguntas e o caminho seguro: conferir o extrato e devolver só pelo botão "Devolver" do Pix recebido, no
app do banco, que manda o dinheiro de volta para a mesma conta de onde saiu.

Nas telas de perguntas de golpe (trabalho, INSS, amor, cartão, empréstimo, venda, Pix por engano, falsa central e falso leilão), o aviso de cada
"Sim" aparece logo abaixo da pergunta. Antes ele só aparecia no resultado, no fim da página, que no celular fica fora
da tela.

## Estou vendendo pela internet (`#venda`)

O golpe agora mira quem vende na OLX, no Marketplace ou em grupos de WhatsApp: print de comprovante ou de "Pix
agendado" com o dinheiro ainda fora da conta, o "paguei a mais, me devolve a diferença", o link para "receber o
pagamento" e o pedido do código que chegou por SMS. Seis perguntas e a regra de ouro: entregue só com o dinheiro no
extrato do seu banco.

A busca da tela inicial passou a achar variações da palavra: "vender" acha "vendendo", "empréstimos" acha
"empréstimo".

## Me ofereceram um empréstimo (`#emprestimo`)

Seis perguntas sobre o golpe do empréstimo com taxa antecipada, que mira quem está negativado: taxa, seguro ou IOF
cobrado antes de o dinheiro cair, Pix para uma pessoa, pedido de senha ou código por SMS, aprovação garantida com
nome sujo, oferta que chegou sem pedir e pressa. Os passos lembram que empréstimo de verdade desconta as taxas do
valor, como conferir a empresa no Banco Central e o MED do Pix para quem já pagou.

Com 15 situações, a tela inicial ganhou uma busca: a pessoa escreve "empréstimo", "cartão" ou "INSS" (com ou sem
acento) e só os cartões que combinam ficam na tela. Quando nada combina, a tela diz o que fazer.

## Ligaram do banco sobre o meu cartão (`#motoboy`)

Seis perguntas sobre o golpe do motoboy: alguém vem buscar o cartão, pedem a senha, mandam cortar o cartão (o chip
continua valendo), mandam ligar para o verso do cartão pelo mesmo telefone (a linha pode continuar presa), a história
do cartão clonado e o pedido de segredo. O passo principal é desligar e conferir no app do banco ou de outro telefone.

Na conferência de boleto digitado à mão, quando a quantidade de números não bate, o app conta e diz quantos faltam ou
sobram ("Contei 37 números... parece que faltam 10"), em vez de só dizer que não reconheceu o código.

## Conheci alguém pela internet (`#amor`)

Oito perguntas sobre o golpe do amor: pedido de dinheiro, presente parado na "alfândega", convite para investir
junto, fotos íntimas, fuga da chamada de vídeo, quem "mora longe", amor declarado rápido e pedido de segredo. Os passos
ensinam a buscar as fotos do perfil por imagem, a não mandar dinheiro nem fotos e a contar para alguém de confiança.
Para chantagem com fotos, o conselho é não pagar, guardar as mensagens e registrar ocorrência.

A tela inicial ganhou também um atalho no topo, "Já caiu num golpe?", para quem chega com pressa não precisar rolar
a lista inteira.

## Ligaram ou escreveram do INSS (`#inss`)

Sete perguntas de sim ou não para aposentados, pensionistas e quem cuida deles: taxa para liberar dinheiro atrasado,
pedido da senha do gov.br, link de prova de vida, dinheiro que caiu na conta sem pedir, ligação "do INSS", ameaça de
corte e desconto que a pessoa não reconhece. Os passos levam ao Meu INSS e ao 135: conferir o extrato, contestar
desconto não autorizado e pedir o bloqueio do benefício para empréstimo. O INSS não liga pedindo dados nem pagamento.

## Antes de comprar numa loja da internet (`#compra`)

Sete perguntas sobre a loja e o anúncio (preço perto da metade, Pix no nome de uma pessoa, só Pix ou boleto,
anúncio em rede social, contagem regressiva, site sem CNPJ e endereço, atendimento só por WhatsApp). Um sinal grave,
ou três de atenção juntos, já dão "Não compre". Embaixo vêm os passos para qualquer compra: digitar o endereço em vez
de clicar no anúncio, conferir o CNPJ na Receita Federal, pesquisar no Reclame Aqui e no consumidor.gov.br e pagar
com cartão virtual, que dá para contestar. O Decreto 7.962/2013 obriga a loja online a mostrar CNPJ e endereço. Regras
em `src/compra.ts`.

## Proteja a conta em 6 ajustes (`#protecao`)

Uma lista para a família fazer junto, com o celular da pessoa mais velha na mão: baixar o limite do Pix (diminuir
vale na hora, aumentar leva de 24 a 48 horas, e esse tempo atrapalha o golpista), deixar baixo o limite da noite
(padrão de R$ 1.000 das 20h às 6h), ligar o aviso de cada transação, pôr senha no celular e no app, combinar que
nunca se instala app a pedido de ninguém, e conferir no Registrato as contas e chaves Pix no CPF dela. Cada item diz
como fazer e por quê, e o que foi feito fica marcado só no aparelho. Mesmo quando o golpe acontece, o prejuízo
fica menor (`src/protecao.ts`).

## Lembrete todo mês na agenda

Na tela Proteger a conta, a família baixa um lembrete mensal para a agenda do celular (arquivo `.ics`, RFC 5545):
dia e hora à escolha, com aviso na hora e a lista do que revisar (limites do Pix, Registrato, palavra-senha e a
conversa sobre os golpes do mês). Proteção contra golpe é hábito. O arquivo é gerado no aparelho. Código em
`src/lembrete.ts`.

## Cartilha para imprimir (`#cartilha`)

Uma folha A4 com os 8 sinais de golpe por mensagem, cada um com um exemplo real de como ele chega, o que fazer
na dúvida e o que fazer se já caiu (MED do Pix e B.O.). Também copia em texto para o grupo do WhatsApp da
comunidade. A cartilha sai da mesma lista que o app usa para ler mensagens (`src/cartilha.ts`), e um teste
garante que cada exemplo impresso é reconhecido pelo próprio app. Serve para CRAS, igreja, grupo de convivência
e sala de espera de UBS, onde está quem mais cai em golpe e menos usa aplicativo.

É ilustrada para quem lê pouco: cada sinal tem um desenho e o exemplo aparece num balão de mensagem, como no
celular. "Na dúvida" e "Se caiu" viram passos numerados com uma palavra grande (Pare, Ligue você, Pergunte;
Banco, Boletim, Avise). Os desenhos são em traço, feitos no próprio código, e saem bem até em impressora preto
e branco.

O botão **Salvar em PDF** abre a tela de impressão do celular ou do computador já com o nome do arquivo pronto
("Cartilha Confere Pix"); é só escolher "Salvar como PDF". O layout de impressão ocupa a folha inteira, em duas
colunas, com texto justificado, e cabe numa página só.

## Rodar

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # site estático em site/
npm test           # testes de unidade e de ponta a ponta (se houver Chrome)
npm run typecheck
npm run build:lib  # biblioteca do motor em dist-lib/
```

Os testes rodam sozinhos no GitHub a cada mudança (aba Actions). São mais de 120 testes. O de ponta a ponta abre o site num Chrome de verdade, faz o pedido como a idosa, abre o link como o familiar, confere que o alerta de golpe aparece e que a resposta "NÃO PAGUE!" sai pronta para o WhatsApp; outro confere sozinho e vê o alerta na hora.

## Estrutura

```
src/
  pedido.ts       pedido no link (base64url), mensagens, recomendação
  treino.ts       modo treino, com códigos inventados
  palavra.ts      palavra-senha da família
  socorro.ts      "caí no golpe, e agora?" e o texto para o banco
  app.ts, trabalho.ts, inss.ts, compra.ts   perguntas de sim ou não de cada golpe
  protecao.ts     os 6 ajustes da conta
  lembrete.ts     lembrete mensal (.ics) para a agenda
  cartilha.ts     cartilha para imprimir
  conferencia/    motor Confere Pix
    pix.ts        leitura do BR Code (TLV + CRC16)
    boleto.ts     linha digitável, DVs módulo 10/11, fator de vencimento
    chave.ts      tipo de chave Pix, CPF e CNPJ alfanumérico
    link.ts, telefone.ts, mensagem.ts   link, número e texto suspeitos
    alertas.ts, bancos.ts, crc16.ts, index.ts
  web/            interface (sem framework): main.ts, camera.ts, icones.ts, estilo.css
tests/
  conferencia/          testes do motor (Pix, boleto, chaves, mensagens)
  *.test.ts             unidade, um arquivo por tela
  fluxo.e2e.test.ts     ponta a ponta com puppeteer
```

## Próximos passos

- [ ] Bot de WhatsApp Business para receber a resposta dentro do app.
- [x] Até 3 pessoas de confiança: na hora de perguntar, a pessoa escolhe quem (o neto pode estar no trabalho, a filha não).
- [x] Ler o código de barras do boleto impresso com a câmera.
- [ ] Parceria com cooperativas de crédito e associações de aposentados.

## Licença

MIT
