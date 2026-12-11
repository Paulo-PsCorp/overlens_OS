import { notFound } from "next/navigation";
import { resumoCrm } from "@/lib/central/crm";
import { META_ANO, NOME_FONTE, SETORES } from "@/lib/central/plano";
import { AvisoFonte, CentralNav, Kpi, Secao, brl, num, pct } from "../_components";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SETORES.map((s) => ({ setor: s.slug }));
}

export default async function SetorPage({ params }: { params: Promise<{ setor: string }> }) {
  const { setor: slug } = await params;
  const setor = SETORES.find((s) => s.slug === slug);
  if (!setor) notFound();

  const resumo = setor.fonteConectada ? await resumoCrm(META_ANO) : null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <CentralNav atual={setor.slug} />

      <header className="mt-8">
        <h1 className="text-3xl font-semibold tracking-tight">{setor.nome}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{setor.resumo}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {setor.pessoas.map((p) => (
            <span key={p.nome} className="rounded-full border border-border px-3 py-1 text-xs">
              <span className="font-medium">{p.nome}</span>
              <span className="text-muted-foreground"> · {p.motor}</span>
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
          <div className="grid gap-3 sm:grid-cols-4">
            <Kpi rotulo="Negócios abertos" valor={num(resumo.vendas.abertos)} dica={`Valor em aberto: ${brl(resumo.vendas.valor_aberto)}`} />
            <Kpi rotulo={`Ganhos em ${META_ANO}`} valor={num(resumo.vendas.ganhos_ano)} dica={brl(resumo.vendas.valor_ganho_ano)} />
            <Kpi rotulo={`Ganhos em ${META_ANO - 1}`} valor={num(resumo.vendas.ganhos_ano_anterior)} dica={brl(resumo.vendas.valor_ganho_ano_anterior)} />
            <Kpi rotulo="Overpass B2B" valor="Funil em criação" pendente dica="Meta 2027: R$ 4,5 milhões" />
          </div>
        ) : setor.slug === "cs" ? (
          (() => {
            const decididas = resumo.cx.renovadas_valor + resumo.cx.perdidas_valor;
            const taxa = decididas > 0 ? resumo.cx.renovadas_valor / decididas : 0;
            const sem1 = resumo.cx.a_vencer.filter((r) => r.mes >= `${META_ANO}-01` && r.mes <= `${META_ANO}-06`);
            return (
              <>
                <div className="grid gap-3 sm:grid-cols-4">
                  <Kpi rotulo="Contas ativas" valor={num(resumo.cx.contas_ativas)} />
                  <Kpi rotulo="Contas em risco" valor={num(resumo.cx.contas_em_risco)} />
                  <Kpi rotulo="Renovação financeira" valor={pct(taxa)} dica="Renovado ÷ (renovado + perdido), últimos 2 anos. Comissão começa em 40%." />
                  <Kpi rotulo="Churn (contas)" valor={num(resumo.cx.contas_churn)} />
                </div>
                <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-surface-950 p-5">
                  <div className="mb-3 text-sm font-medium">Renovações a vencer no 1º semestre de {META_ANO}</div>
                  <table className="w-full text-sm tabular-nums">
                    <thead className="text-xs text-muted-foreground">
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
                        <tr key={r.mes + r.produto} className="border-t border-border">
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
              </>
            );
          })()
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
            <div key={r.titulo} className="rounded-xl border border-border bg-surface-950 p-5">
              <div className="text-sm font-medium">{r.titulo}</div>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {r.itens.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Modelo de remuneração: fixo + variável individual + variável interdependente + bônus coletivo. Upgrades e vendas
          avulsas: 2% para quem identificou, 4% para quem fechou. +R$3 por ingresso dos canais pessoais vale para todos.
        </p>
      </Secao>
    </main>
  );
}
