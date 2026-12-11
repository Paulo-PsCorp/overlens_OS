# Regras de Apuração

## Um número só é útil quando todo mundo sabe exatamente o que ele conta.

Esta página reúne as regras que transformam vendas em números: o que é contrato fechado, quando o dinheiro conta como recebido, quando a comissão é paga e como uma venda é atribuída a uma pessoa.

## Contratado e recebido

A meta conta **contrato fechado**. A Central mostra também o **recebido**, porque é o recebido que paga as comissões. <dado q="A" />

- **Contratado**: o valor total do contrato, contado no mês em que ele foi fechado. Uma Vanguarda em 12 parcelas conta pelo valor cheio no mês da venda.
- **Recebido**: o dinheiro que de fato entrou, parcela a parcela.

Como o CRM calcula hoje, a partir das cobranças da Hotmart e do Stripe: <dado q="B" nota="Prévia em ajuste: ainda fica abaixo do total real de contratos de 2026." />

| Tipo de cobrança | Contratado | Recebido |
| :---- | :---- | :---- |
| Parcelado no cartão ou à vista | O valor cheio da venda | O valor cheio da venda |
| Parcelamento recorrente (cobrança mês a mês de um contrato de várias parcelas) | Valor da parcela × número de parcelas, na primeira cobrança | Cada parcela, quando é paga |
| Assinatura mensal | Cada cobrança do mês | Cada cobrança paga |

Vendas registradas como ganhas no funil do CRM, que também passam pela Hotmart, ainda não são somadas ao contratado, para não contar a mesma venda duas vezes. A regra que concilia as duas fontes está pendente. <dado q="E" />

## Quando a comissão é paga

As comissões são calculadas sobre **recebimentos efetivos**. <dado q="A" />

- **Venda parcelada recebe parcelado; venda à vista recebe à vista.**
- Comissão de assinatura self-service incide sobre os recebimentos do primeiro ano.
- Venda estornada, cancelada ou em chargeback não gera comissão; o que já foi pago é compensado nas próximas apurações. <dado q="C" nota="Regra usual, ainda não formalizada no documento de origem." />

## Atribuição de ingressos

Cada pessoa da equipe tem o seu **link rastreado**. O CRM lê o código de rastreio da venda e atribui o ingresso a quem trouxe o comprador. É assim que funcionam os incentivos de "R$ por ingresso" de qualquer setor. <dado q="A" />

Para o número bater, três condições precisam valer:

1. **O código precisa chegar ao checkout.** A Hotmart registra os parâmetros de rastreio próprios dela (`src` e `sck`), não as UTMs. A página de venda precisa repassar o código da pessoa para o link do checkout.
2. **Vendas fora da Hotmart chegam sem rastreio.** Ingresso vendido por outro meio não é atribuído automaticamente.
3. **A regra de desempate precisa estar escrita.** Por exemplo: vale o último link clicado; ingresso sem código não conta para ninguém; cupom tem prioridade sobre link. <dado q="E" nota="Regra de desempate a definir." />

## Quem vê o quê

A Central é um sistema interno, só para contas `@overlens.com.br`. Dentro dela, a visibilidade proposta é esta: <dado q="C" nota="Proposta; precisa ser alinhada com a regra D9 do CRM." />

| Informação | Quem vê |
| :---- | :---- |
| Meta da empresa e progresso total | Toda a equipe |
| Regras de OTE de todos os setores | Toda a equipe |
| Os próprios números e o próprio variável em R$ | A própria pessoa |
| Números e variável dos outros | Administração |
| Valor de cada cliente (LTV, valor de cada negócio) para CS e SDR | Continua mascarado |
| Condições do bônus dos sócios | Administração |

Hoje o CRM aplica a regra D9: SDR, CS e Marketing não veem valores em reais. A Central segue a mesma régua até a revisão dessa regra, para que nenhum dos dois sistemas mostre o que o outro esconde.

## Pendências

- Conciliar vendas do funil do CRM com as cobranças da Hotmart no contratado. <dado q="E" />
- Formalizar a regra de desempate da atribuição por link. <dado q="E" />
- Revisar a regra D9 de visibilidade no CRM e na Central. <dado q="E" />
