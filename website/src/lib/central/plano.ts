// Plano da Central da TRU: meta anual, ritmo mensal por motor, setores e regras de OTE.
// Fonte: documento "OTEs da Overlens" (Google Docs), cenário sazonal. Valores editáveis aqui
// até as metas ganharem cadastro próprio no sistema.

export const META_ANO = 2027;
export const META_TOTAL = 10_000_000;

export type MotorId = "vanguarda" | "overpass_b2b" | "overpass_b2c";

/** Cor de cada motor nos gráficos (paleta `.central-viz` em globals.css). A cor segue o motor. */
export const COR_MOTOR = {
  vanguarda: "var(--viz-1)",
  overpass_b2b: "var(--viz-2)",
  overpass_b2c: "var(--viz-3)",
  atlas: "var(--viz-4)",
  outros: "var(--viz-outros)",
} as const;

export const MOTORES: { id: MotorId; nome: string; meta: number; descricao: string; cor: string }[] = [
  { id: "vanguarda", nome: "Vanguarda", meta: 4_500_000, descricao: "Atlas → Vanguarda", cor: COR_MOTOR.vanguarda },
  { id: "overpass_b2b", nome: "Overpass B2B", meta: 4_500_000, descricao: "Licenças para empresas", cor: COR_MOTOR.overpass_b2b },
  { id: "overpass_b2c", nome: "Overpass B2C", meta: 1_000_000, descricao: "Assinaturas individuais", cor: COR_MOTOR.overpass_b2c },
];

/** Ritmo planejado (contratado) por mês, cenário sazonal. Índice 0 = janeiro. */
export const PLANO_MENSAL: Record<MotorId, number[]> = {
  vanguarda: [272160, 0, 453600, 514080, 514080, 423360, 362880, 604800, 0, 604800, 483840, 272160],
  overpass_b2b: [159680, 189620, 349300, 429140, 469060, 419160, 269460, 528940, 538920, 528940, 389220, 229540],
  overpass_b2c: [11144, 19502, 33830, 48556, 63282, 77411, 90346, 106266, 115022, 131340, 145867, 158205],
};

/** Edições do Atlas em 2027 (cenário sazonal): data, ingressos planejados, Vanguardas planejadas. */
export const ATLAS_2027 = [
  { data: "30 e 31/01", mes: 1, ingressos: 900, vanguardas: 27 },
  { data: "6 e 7/03", mes: 3, ingressos: 1500, vanguardas: 45 },
  { data: "10 e 11/04", mes: 4, ingressos: 1700, vanguardas: 51 },
  { data: "15 e 16/05", mes: 5, ingressos: 1700, vanguardas: 51 },
  { data: "19 e 20/06", mes: 6, ingressos: 1400, vanguardas: 42 },
  { data: "24 e 25/07", mes: 7, ingressos: 1200, vanguardas: 36 },
  { data: "28 e 29/08", mes: 8, ingressos: 2000, vanguardas: 60 },
  { data: "02 e 03/10", mes: 10, ingressos: 2000, vanguardas: 60 },
  { data: "06 e 07/11", mes: 11, ingressos: 1600, vanguardas: 48 },
  { data: "11 e 12/12", mes: 12, ingressos: 900, vanguardas: 27 },
];

export const MESES_CURTOS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export function planoDoMes(i: number): number {
  return MOTORES.reduce((s, m) => s + PLANO_MENSAL[m.id][i], 0);
}

export type FonteDados = "crm" | "plataforma_produto" | "plataforma_marketing" | "plataforma_estudio";

export interface RegraOte {
  titulo: string;
  itens: string[];
}

export interface Setor {
  slug: string;
  nome: string;
  pessoas: { nome: string; motor: string }[];
  fonte: FonteDados;
  fonteConectada: boolean;
  resumo: string;
  ote: RegraOte[];
}

export const SETORES: Setor[] = [
  {
    slug: "vendas",
    nome: "Vendas",
    pessoas: [{ nome: "Cássia", motor: "Sales-Led Growth" }],
    fonte: "crm",
    fonteConectada: true,
    resumo: "Overpass B2B, recuperação da Vanguarda na base do Atlas e downsell para o Overpass.",
    ote: [
      { titulo: "Overpass B2B", itens: ["Até 100% da meta: 2% SDR + 4% closer (6%)", "De 100% a 150%: 3% SDR + 6% closer (9%)", "Acima de 150%: 4% SDR + 8% closer (12%)"] },
      { titulo: "Vanguarda, recuperação (base do Atlas)", itens: ["Até 100% da meta: 3%", "De 100% a 150%: 6%", "Acima de 150%: 9%"] },
      { titulo: "Downsell Vanguarda → Overpass (base do Atlas)", itens: ["Até 100% da meta: 4%", "De 100% a 150%: 8%", "Acima de 150%: 12%"] },
      { titulo: "Fora do Atlas", itens: ["Vanguarda: 2% SDR + 4% closer", "Overpass: 2% SDR + 4% closer", "Venda parcelada recebe parcelado; à vista recebe à vista"] },
    ],
  },
  {
    slug: "cs",
    nome: "Customer Success",
    pessoas: [{ nome: "Nanda", motor: "Success-Led Growth" }],
    fonte: "crm",
    fonteConectada: true,
    resumo: "Renovações, upgrades, depoimentos e venda de ingressos para a base.",
    ote: [
      { titulo: "Renovações da Vanguarda (tier S / A / B)", itens: ["Abaixo de 40% de renovação financeira: 0%", "40% a 49,99%: 3% / 1,5% / 0,5%", "50% a 69,99%: 4% / 2% / 1%", "70% a 79,99%: 6% / 3% / 1,5%", "80% a 89,99%: 8% / 4% / 2%", "90% a 100%: 10% / 5% / 2,5%"] },
      { titulo: "Depoimentos (com portões de qualidade)", itens: ["Texto: R$10", "Áudio: R$20", "Entrevista: R$30", "Vídeo (UGC): R$50", "Não cumulativo: se evoluir, recebe a diferença"] },
      { titulo: "Ingressos para a base", itens: ["+R$3 por ingresso via grupos, WhatsApp ou e-mail da base", "Até 10% em renovações e 2% em upgrades"] },
    ],
  },
  {
    slug: "parcerias",
    nome: "Parcerias",
    pessoas: [{ nome: "Matheus", motor: "Partner-Led Growth" }],
    fonte: "crm",
    fonteConectada: true,
    resumo: "Patrocínios (venda e relacionamento) e ingressos vendidos por creators.",
    ote: [
      { titulo: "Patrocínios (fechamento + relacionamento)", itens: ["Até 100% da meta: 10%", "De 100% a 150%: 12%", "Acima de 150%: 14%", "Meta definida por receita, não por quantidade de cotas"] },
      { titulo: "Creators e influencers", itens: ["+R$3 por ingresso vendido por creators/influencers"] },
    ],
  },
  {
    slug: "produto",
    nome: "Produto",
    pessoas: [
      { nome: "Eduardo", motor: "Product-Led Growth" },
      { nome: "Fernando", motor: "Product-Led Growth" },
    ],
    fonte: "plataforma_produto",
    fonteConectada: false,
    resumo: "Contas gratuitas ativadas, assinaturas self-service, renovações e ingressos vendidos de dentro do Overpass.",
    ote: [
      { titulo: "Contas gratuitas ativadas", itens: ["Eduardo: +R$0,25 por conta", "Fernando: +R$0,50 por conta", "Definição de \"ativada\" pendente"] },
      { titulo: "Assinaturas self-service (recebimentos do 1º ano)", itens: ["Eduardo: 2%", "Fernando: 4%", "Qualidade, segurança e adoção são condições de elegibilidade"] },
      { titulo: "Renovações", itens: ["Eduardo: 1%", "Fernando: 2%"] },
      { titulo: "Outros", itens: ["+R$3 por ingresso do Atlas vendido direto do Overpass", "Depoimentos: R$2 texto, R$4 áudio, R$6 vídeo", "Cota por patrocínio no Overpass (montante a definir)"] },
    ],
  },
  {
    slug: "branding-estudio",
    nome: "Branding/Estúdio",
    pessoas: [
      { nome: "Thaís", motor: "Brand-Led Growth" },
      { nome: "Lucas", motor: "Content-Led Growth" },
    ],
    fonte: "plataforma_estudio",
    fonteConectada: false,
    resumo: "Conversão de landing pages, criativos dentro do CPA, canais institucionais e canais de cortes.",
    ote: [
      { titulo: "Thaís (Brand-Led)", itens: ["Até R$6 por ingresso vendido em criativos dentro do CPA", "Bônus de landing page por faixa de conversão (a partir de 3,5%)", "+R$3 por ingresso orgânico em canal institucional", "20% do bônus por MQL para o comercial"] },
      { titulo: "Lucas (Content-Led)", itens: ["+R$5 por ingresso vindo dos canais de cortes", "R$5 por mil contas qualificadas pelos cortes", "50% do Adsense dos canais de corte"] },
    ],
  },
  {
    slug: "aquisicao-marketing",
    nome: "Aquisição/Marketing",
    pessoas: [{ nome: "Timóteo", motor: "Paid-Led Growth" }],
    fonte: "plataforma_marketing",
    fonteConectada: false,
    resumo: "Testa, distribui e escala os criativos e páginas vencedores dentro do CPA aprovado.",
    ote: [
      { titulo: "Portão 1, conversão de página", itens: ["Até 3%: R$0", "3,5% a 3,99%: R$0,25 por ingresso", "4% a 4,99%: R$0,50", "5% a 5,99%: R$1,00", "6% a 7,99%: R$1,50", "8% ou mais: R$2,50"] },
      { titulo: "Portão 2, CPA do criativo (por ingresso)", itens: ["Acima de R$100: R$0", "R$90 a 99: R$0,40", "R$70 a 79: R$0,85", "R$50 a 59: R$2,00", "R$30 a 39: R$4,00", "Abaixo de R$29: R$6,00"] },
      { titulo: "Lead qualificado", itens: ["80% do bônus por MQL para o comercial"] },
    ],
  },
];

export const NOME_FONTE: Record<FonteDados, string> = {
  crm: "CRM (Growth System)",
  plataforma_produto: "Plataforma de produto",
  plataforma_marketing: "Plataforma de marketing",
  plataforma_estudio: "Plataforma do estúdio",
};
