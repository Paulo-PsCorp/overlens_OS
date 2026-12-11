import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resumoCrm } from "@/lib/central/crm";
import { COR_MOTOR, META_ANO, NOME_FONTE, SETORES, type Setor } from "@/lib/central/plano";
import { getAllCentralFlat, getCentralDocBySegments, type DocFile } from "@/lib/docs";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { DocPagination } from "@/components/doc-pagination";
import { AvisoFonte, Cartao, Kpi, Secao, brl, num, pct } from "../_components";
import { BarrasEmpilhadas } from "../charts";

export const dynamic = "force-dynamic";

/** Prefixo das páginas de documentação dentro da Central. */
const DOCS = "documentacao";

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug[0] === DOCS) {
    const doc = getCentralDocBySegments(slug.slice(1));
    return { title: doc ? doc.file.title : "Não encontrado" };
  }
  return { title: SETORES.find((s) => s.slug === slug[0])?.nome ?? "Central da TRU" };
}

function docDoSetor(setor: Setor): DocFile | undefined {
  const titulo = setor.nome.replace("/", " e ");
  return getAllCentralFlat().find((f) => f.title === titulo);
}

export default async function CentralSlugPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  if (slug[0] === DOCS) return <DocPage segments={slug.slice(1)} />;
  const setor = slug.length === 1 ? SETORES.find((s) => s.slug === slug[0]) : undefined;
  if (!setor) notFound();
  return <SetorPage setor={setor} />;
}

function DocPage({ segments }: { segments: string[] }) {
  const result = getCentralDocBySegments(segments);
  if (!result) notFound();
  const { file } = result;
  const flat = getAllCentralFlat();
  const idx = flat.findIndex((f) => f.segments.join("/") === file.segments.join("/"));
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx < flat.length - 1 ? flat[idx + 1] : null;
  return (
    <div className="mx-auto max-w-4xl px-6 pt-4 pb-8 md:px-8 md:pt-5 md:pb-10">
      <MarkdownRenderer content={file.content} title={file.title} />
      <DocPagination prev={prev} next={next} basePath={`/central/${DOCS}`} />
    </div>
  );
}

async function SetorPage({ setor }: { setor: Setor }) {
  const resumo = setor.fonteConectada ? await resumoCrm(META_ANO) : null;
  const doc = docDoSetor(setor);

  return (
    <main className="central-viz mx-auto max-w-6xl px-6 py-8">
      <header>
        <div className="text-xs font-medium uppercase tracking-[0.2em] text-surface-300">Central da TRU · Setor</div>
        <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight text-surface-white">{setor.nome}</h1>
        <p className="mt-2 max-w-2xl text-surface-300">{setor.resumo}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {setor.pessoas.map((p) => (
            <span key={p.nome} className="rounded-full border border-surface-800 bg-surface-950 px-3 py-1 text-xs">
              <span className="font-medium text-surface-white">{p.nome}</span>
              <span className="text-surface-300"> · {p.motor}</span>
            </span>
          ))}
        </div>
      </header>

      <Secao titulo="Indicadores" descricao={`Fonte: ${NOME_FONTE[setor.fonte]}`}>
        {!setor.fonteConectada ? (
          <AvisoFonte>
            Os indicadores deste setor vão chegar da {NOME_FONTE[setor.fonte].toLowerCase()}. A integração ainda não
            está ligada; as regras de OTE abaixo já valem.
          </AvisoFonte>
        ) : !resumo ? (
          <AvisoFonte>Não foi possível ler o CRM agora.</AvisoFonte>
        ) : setor.slug === "vendas" ? (
          <>
            <div className="grid gap-3 sm:grid-cols-4">
              <Kpi rotulo="Negócios abertos" valor={num(resumo.vendas.abertos)} dica={`Valor em aberto: ${brl(resumo.vendas.valor_aberto)}`} />
              <Kpi rotulo={`Ganhos em ${META_ANO}`} valor={num(resumo.vendas.ganhos_ano)} dica={brl(resumo.vendas.valor_ganho_ano)} />
              <Kpi rotulo={`Ganhos em ${META_ANO - 1}`} valor={num(resumo.vendas.ganhos_ano_anterior)} dica={brl(resumo.vendas.valor_ganho_ano_anterior)} />
              <Kpi rotulo="Overpass B2B" valor="Funil em criação" pendente dica="Meta 2027: R$ 4,5 milhões" cor={COR_MOTOR.overpass_b2b} />
            </div>
            {resumo.vendas.ganhos_por_mes.length > 0 && (
              <Cartao className="mt-3">
                <div className="mb-1 text-sm font-medium text-surface-white">Valor ganho por mês no funil do CRM</div>
                <BarrasEmpilhadas
                  dados={resumo.vendas.ganhos_por_mes.map((g) => ({ mes: g.mes, valor: g.valor }))}
                  categoria="mes"
                  series={[{ chave: "valor", rotulo: "Valor ganho", cor: COR_MOTOR.vanguarda }]}
                  rotuloAcessivel="Valor de negócios ganhos por mês"
                  altura={220}
                />
              </Cartao>
            )}
          </>
        ) : setor.slug === "cs" ? (
          <IndicadoresCs resumo={resumo} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <Kpi
              rotulo="Oportunidades no funil"
              valor={num(Object.values(resumo.parcerias.oportunidades_por_estagio).reduce((s, n) => s + n, 0))}
              dica={Object.entries(resumo.parcerias.oportunidades_por_estagio).map(([k, v]) => `${k}: ${v}`).join(" · ")}
            />
            <Kpi rotulo="Acordos ativos" valor={num(resumo.parcerias.acordos_ativos)} />
            <Kpi rotulo="Receita em acordos" valor={brl(resumo.parcerias.acordos_valor)} dica="Meta por receita, a definir" />
          </div>
        )}
      </Secao>

      <Secao titulo="OTE do setor" descricao="Regras do variável individual. Valores individuais em R$ ficam visíveis só para a própria pessoa e para os admins.">
        <div className="grid gap-3 sm:grid-cols-2">
          {setor.ote.map((r) => (
            <Cartao key={r.titulo}>
              <div className="text-sm font-medium text-surface-white">{r.titulo}</div>
              <ul className="mt-3 space-y-1.5 text-sm text-surface-300">
                {r.itens.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 inline-block size-1 shrink-0 rounded-full bg-surface-400" aria-hidden />
                    {i}
                  </li>
                ))}
              </ul>
            </Cartao>
          ))}
        </div>
        {doc && (
          <Link
            href={`/central/${DOCS}/${doc.segments.join("/")}`}
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-surface-white underline underline-offset-4 hover:text-surface-300"
          >
            Ler a documentação completa do OTE de {setor.nome}
          </Link>
        )}
      </Secao>
    </main>
  );
}

function IndicadoresCs({ resumo }: { resumo: NonNullable<Awaited<ReturnType<typeof resumoCrm>>> }) {
  const decididas = resumo.cx.renovadas_valor + resumo.cx.perdidas_valor;
  const taxa = decididas > 0 ? resumo.cx.renovadas_valor / decididas : 0;
  const sem1 = resumo.cx.a_vencer.filter((r) => r.mes >= `${META_ANO}-01` && r.mes <= `${META_ANO}-06`);
  const mesesSem1 = Array.from(new Set(sem1.map((r) => r.mes))).sort();
  const porMes = mesesSem1.map((mes) => ({
    mes,
    vanguarda: sem1.filter((r) => r.mes === mes && r.produto === "Vanguarda").reduce((s, r) => s + r.valor, 0),
    overpass: sem1.filter((r) => r.mes === mes && r.produto === "Overpass").reduce((s, r) => s + r.valor, 0),
  }));
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-4">
        <Kpi rotulo="Contas ativas" valor={num(resumo.cx.contas_ativas)} />
        <Kpi rotulo="Contas em risco" valor={num(resumo.cx.contas_em_risco)} />
        <Kpi rotulo="Renovação financeira" valor={pct(taxa)} dica="Renovado ÷ (renovado + perdido), últimos 2 anos. Comissão começa em 40%." />
        <Kpi rotulo="Churn (contas)" valor={num(resumo.cx.contas_churn)} />
      </div>
      <Cartao className="mt-3">
        <div className="mb-1 text-sm font-medium text-surface-white">Renovações a vencer no 1º semestre de {META_ANO}</div>
        <BarrasEmpilhadas
          dados={porMes}
          categoria="mes"
          series={[
            { chave: "vanguarda", rotulo: "Vanguarda", cor: COR_MOTOR.vanguarda },
            { chave: "overpass", rotulo: "Overpass", cor: COR_MOTOR.overpass_b2c },
          ]}
          rotuloAcessivel="Valor de renovações a vencer por mês"
          altura={240}
        />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full font-heading text-sm uppercase tabular-nums">
            <thead className="text-xs text-surface-300">
              <tr>
                <th className="py-1 text-left font-medium">Mês</th>
                <th className="py-1 text-left font-medium">Produto</th>
                <th className="py-1 text-right font-medium">Renovações</th>
                <th className="py-1 text-right font-medium">Valor</th>
                <th className="py-1 text-right font-medium">Meta (50%)</th>
              </tr>
            </thead>
            <tbody>
              {sem1.map((r) => (
                <tr key={r.mes + r.produto} className="border-t border-surface-800">
                  <td className="py-1">{r.mes}</td>
                  <td className="py-1">{r.produto}</td>
                  <td className="py-1 text-right">{num(r.renovacoes)}</td>
                  <td className="py-1 text-right">{brl(r.valor)}</td>
                  <td className="py-1 text-right">{brl(r.valor * 0.5)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Cartao>
    </>
  );
}
