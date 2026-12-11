# Fontes de Dados da Central

## A TRU lê os números onde eles nascem e não guarda cópia de cliente.

A Central da TRU é o lugar onde a equipe vê a meta, os setores e as regras de remuneração. Ela **não é** o lugar onde as vendas acontecem: os números nascem nos sistemas operacionais e chegam à Central já agregados. <dado q="A" />

## O CRM

O CRM da Overlens (Growth System) reúne quatro sistemas operacionais num só aplicativo e num só banco de dados. <dado q="A" />

| Sistema | Para que serve | Alimenta na Central |
| :---- | :---- | :---- |
| **Gerenciador de contatos** | Base única de clientes, reconstruída a partir da Hotmart, do Stripe e dos formulários | Contratado e recebido por produto, ingressos do Atlas |
| **Sales OS** | Funil de vendas, leads, cadências, recuperação de carrinho, metas e OTE de Vendas | Negócios abertos e ganhos |
| **CX OS** | Carteira de contas, saúde do cliente, renovações, tickets, NPS e automações | Contas ativas, risco, churn, renovações |
| **Partner OS** | Funil de parceiros, acordos e catálogo de benefícios | Oportunidades e acordos |

O Marketing OS, que também vivia no CRM, está saindo de lá. A atribuição de vendas por pessoa (links rastreados), que hoje depende dele, precisa ser preservada antes da remoção. <dado q="B" nota="Decisão de remover o Marketing OS tomada; migração da atribuição pendente." />

### Como a leitura funciona

- A TRU chama uma função de leitura do CRM que devolve **apenas números agregados** (somas e contagens por mês, motor e setor). Nenhuma linha de cliente sai do CRM.
- A leitura é feita no servidor e guardada por **60 segundos**: uma venda nova aparece na Central em até um minuto.
- Se o CRM não responder, a Central avisa que os números estão indisponíveis, em vez de mostrar zero.

## As plataformas de cada setor

| Setor | Fonte | Situação |
| :---- | :---- | :---- |
| Vendas, Customer Success, Parcerias | CRM | Ligado |
| Ingressos por pessoa (link rastreado) | CRM | Ligado para a Hotmart |
| Produto | Plataforma de produto | A integrar <dado q="E" /> |
| Aquisição e Marketing | Plataforma de marketing | A integrar <dado q="E" /> |
| Branding e Estúdio | Plataforma do estúdio | A integrar <dado q="E" /> |

## Documentação e treinamento

A aba de Treinamento do CRM já lê os documentos da TRU (políticas e guias) por uma API de leitura, sem guardar cópia. A direção é que a TRU seja também a origem do conteúdo das aulas, e que o CRM fique com a mecânica: progresso, missões e confirmações de leitura. <dado q="B" nota="Direção aprovada; migração das aulas ainda não feita." />

## O que vem depois

A Central é o primeiro passo da TRU como centro de dados da Overlens. O próximo é guardar um retrato diário dos números, para ter histórico próprio e acompanhar a evolução mesmo quando uma fonte estiver fora do ar. <dado q="C" />
