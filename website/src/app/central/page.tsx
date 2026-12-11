import Link from "next/link";
import { resumoCrm } from "@/lib/central/crm";
import {
  ATLAS_2027,
  MESES_CURTOS,
  META_ANO,
  META_TOTAL,
  MOTORES,
  PLANO_MENSAL,
  planoDoMes,
} from "@/lib/central/plano";
import { AvisoFonte, Barra, Kpi, Secao, brl, num, pct } from "./_components";
import { RitmoChart, type PontoRitmo } from "./ritmo-chart";

export const dynamic = "force-dynamic";

function hojeSP(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
}

export default async function CentralPage() {
  const resumo = await resumoCrm(META_ANO);
  const hoje = hojeSP();
  const anoCorrente = hoje.getFullYear();
  const comecou = anoCorrente >= META_ANO;
  const mesAtual = anoCorrente > META_ANO ? 11 : comecou ? hoje.getMonth() : -1;

  // Ritmo planejado até hoje: meses fechados + fração do mês corrente.
  let ritmoHoje = 0;
  if (comecou) {
    for (let i = 0; i < mesAtual; i++) ritmoHoje += planoDoMes(i);
    if (anoCorrente === META_ANO) {
      const diasMes = new Date(META_ANO, mesAtual + 1, 0).getDate();
      ritmoHoje += (planoDoMes(mesAtual) * hoje.getDate()) / diasMes;
    } else {
      ritmoHoje += planoDoMes(11);
    }
  }

  const meses = resumo?.meses ?? [];
  const contratadoTotal = meses.reduce((s, m) => s + m.contratado, 0);
  const recebidoTotal = meses.reduce((s, m) => s + m.recebido, 0);
  const porMotor = (motor: string, campo: "contratado" | "recebido") =>
    meses.filter((m) => m.motor === motor).reduce((s, m) => s + m[campo], 0);
  const falta = Math.max(META_TOTAL - contratadoTotal, 0);
  const superou = contratadoTotal > META_TOTAL;

  const pontos: PontoRitmo[] = [];
  for (let i = 0, acumPlan = 0, acumReal = 0; i < 12; i++) {
    acumPlan += planoDoMes(i);
    const chave = `${META_ANO}-${String(i + 1).padStart(2, "0")}`;
    acumReal += meses.filter((m) => m.mes === chave).reduce((s, m) => s + m.contratado, 0);
    pontos.push({ mes: MESES_CURTOS[i], planejado: acumPlan, realizado: comecou && i <= mesAtual ? acumReal : null });
  }

  const ingressosAno = (resumo?.atlas_ingressos ?? [])
    .filter((a) => a.mes.startsWith(String(META_ANO)))
    .reduce((s, a) => s + a.ingressos, 0);
  const ingressosAnterior = (resumo?.atlas_ingressos ?? [])
    .filter((a) => a.mes.startsWith(String(META_ANO - 1)))
    .reduce((s, a) => s + a.ingressos, 0);
  const ingressosPlano = ATLAS_2027.reduce((s, a) => s + a.ingressos, 0);
  const proximoAtlas = ATLAS_2027.find((a) => (comecou ? a.mes >= mesAtual + 1 : true)) ?? null;

  const anterior = resumo?.ano_anterior ?? [];
  const antContratado = anterior.reduce((s, m) => s + m.contratado, 0);
  const antRecebido = anterior.reduce((s, m) => s + m.recebido, 0);
  const antMotor = (motor: string) => anterior.find((m) => m.motor === motor);

  const renov1s = (resumo?.cx.a_vencer ?? []).filter(
    (r) => r.mes >= `${META_ANO}-01` && r.mes <= `${META_ANO}-06`,
  );
  const vanguardaAVencer = renov1s.filter((r) => r.produto === "Vanguarda");

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      {/* Meta principal */}
      <section className="pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Meta {META_ANO} · Over Led Growth
          </h1>
          <span className="text-xs text-muted-foreground">
            {resumo ? `CRM atualizado ${new Date(resumo.gerado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}` : "CRM indisponível"}
          </span>
        </div>
        <div className="mt-4 text-5xl font-semibold font-heading uppercase tabular-nums tracking-tight sm:text-7xl">
          {superou ? `+${brl(contratadoTotal - META_TOTAL)}` : brl(falta)}
        </div>
        <p className="mt-2 text-muted-foreground">
          {superou
            ? `acima da meta de ${brl(META_TOTAL)}. A meta foi superada.`
            : `faltam para ${brl(META_TOTAL)} em contratos fechados em ${META_ANO}.`}
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium">Contratado</span>
              <span className="font-heading uppercase tabular-nums">
                {brl(contratadoTotal)} · {pct(contratadoTotal / META_TOTAL)}
              </span>
            </div>
            <Barra valor={contratadoTotal} meta={META_TOTAL} ritmo={comecou ? ritmoHoje : undefined} tamanho="lg" rotulo="Contratado em relação à meta" />
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-muted-foreground">Recebido</span>
              <span className="font-heading uppercase tabular-nums text-muted-foreground">
                {brl(recebidoTotal)} · {pct(recebidoTotal / META_TOTAL)}
              </span>
            </div>
            <Barra valor={recebidoTotal} meta={META_TOTAL} tamanho="sm" rotulo="Recebido em relação à meta" />
          </div>
        </div>

        <p className="mt-5 text-xs text-muted-foreground">
          {comecou
            ? `Ritmo planejado até hoje: ${brl(ritmoHoje)} (traço vertical na barra). ${
                contratadoTotal >= ritmoHoje ? "Estamos à frente do ritmo." : `Estamos ${brl(ritmoHoje - contratadoTotal)} atrás do ritmo.`
              }`
            : `A contagem começa em 1º de janeiro de ${META_ANO}. Conta todo dinheiro contratado: Vanguarda, Overpass, ingressos do Atlas, patrocínios e demais vendas.`}
        </p>
      </section>

      {/* Motores */}
      <Secao titulo="Motores de crescimento" descricao="Os três motores somam a meta. Atlas, patrocínios e outras receitas entram por cima.">
        <div className="grid gap-3 sm:grid-cols-3">
          {MOTORES.map((m) => {
            const valor = m.id === "overpass_b2b" ? 0 : porMotor(m.id, "contratado");
            return (
              <div key={m.id} className="rounded-xl border border-border bg-surface-950 p-5">
                <div className="text-sm font-medium">{m.nome}</div>
                <div className="text-xs text-muted-foreground">{m.descricao}</div>
                <div className="mt-3 text-2xl font-semibold font-heading uppercase tabular-nums">{brl(valor)}</div>
                <div className="mb-3 text-xs text-muted-foreground">de {brl(m.meta)} · {pct(valor / m.meta)}</div>
                <Barra valor={valor} meta={m.meta} tamanho="sm" rotulo={`${m.nome} em relação à meta`} />
                {m.id === "overpass_b2b" && (
                  <p className="mt-3 text-xs text-muted-foreground">Conta a partir do funil B2B do CRM (em criação).</p>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Kpi rotulo={`Ingressos Atlas ${META_ANO}`} valor={num(ingressosAno)} dica={`Plano: ${num(ingressosPlano)} em 10 edições`} />
          <Kpi rotulo="Receita de ingressos" valor={brl(porMotor("atlas", "contratado"))} dica="Entra na meta, além dos motores" />
          <Kpi
            rotulo="Próximo Atlas"
            valor={proximoAtlas ? proximoAtlas.data : "Sem data"}
            dica={proximoAtlas ? `Plano: ${num(proximoAtlas.ingressos)} ingressos · ${proximoAtlas.vanguardas} Vanguardas` : undefined}
          />
        </div>
      </Secao>

      {/* Ritmo */}
      <Secao titulo="Ritmo do ano" descricao="Contratado acumulado contra o plano mês a mês (cenário sazonal).">
        <div className="rounded-xl border border-border bg-surface-950 p-5">
          <RitmoChart dados={pontos} />
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-muted-foreground">Ver tabela do plano</summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-right font-heading uppercase tabular-nums">
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th className="py-1 text-left font-medium">Mês</th>
                    {MOTORES.map((m) => (
                      <th key={m.id} className="py-1 font-medium">{m.nome}</th>
                    ))}
                    <th className="py-1 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {MESES_CURTOS.map((mes, i) => (
                    <tr key={mes} className="border-t border-border">
                      <td className="py-1 text-left">{mes}</td>
                      {MOTORES.map((m) => (
                        <td key={m.id} className="py-1">{brl(PLANO_MENSAL[m.id][i])}</td>
                      ))}
                      <td className="py-1 font-medium">{brl(planoDoMes(i))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </Secao>

      {/* Setores */}
      <Secao titulo="Setores" descricao="Números ao vivo do CRM. Clique em um setor para ver o OTE e os indicadores.">
        {resumo ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/central/vendas" className="rounded-xl border border-border bg-surface-950 p-5 transition-colors hover:bg-surface-900">
              <div className="text-sm font-medium">Vendas</div>
              <div className="mt-3 text-2xl font-semibold font-heading uppercase tabular-nums">{num(resumo.vendas.abertos)}</div>
              <div className="text-xs text-muted-foreground">negócios abertos no funil</div>
              <div className="mt-2 text-xs text-muted-foreground">
                {resumo.vendas.ganhos_ano_anterior} ganhos em {META_ANO - 1} · {brl(resumo.vendas.valor_ganho_ano_anterior)}
              </div>
            </Link>
            <Link href="/central/cs" className="rounded-xl border border-border bg-surface-950 p-5 transition-colors hover:bg-surface-900">
              <div className="text-sm font-medium">Customer Success</div>
              <div className="mt-3 text-2xl font-semibold font-heading uppercase tabular-nums">{num(resumo.cx.contas_ativas)}</div>
              <div className="text-xs text-muted-foreground">contas ativas · {num(resumo.cx.contas_em_risco)} em risco</div>
              <div className="mt-2 text-xs text-muted-foreground">
                {vanguardaAVencer.reduce((s, r) => s + r.renovacoes, 0)} Vanguardas a renovar no 1º semestre ·{" "}
                {brl(vanguardaAVencer.reduce((s, r) => s + r.valor, 0))}
              </div>
            </Link>
            <Link href="/central/parcerias" className="rounded-xl border border-border bg-surface-950 p-5 transition-colors hover:bg-surface-900">
              <div className="text-sm font-medium">Parcerias</div>
              <div className="mt-3 text-2xl font-semibold font-heading uppercase tabular-nums">
                {num(Object.values(resumo.parcerias.oportunidades_por_estagio).reduce((s, n) => s + n, 0))}
              </div>
              <div className="text-xs text-muted-foreground">oportunidades no funil</div>
              <div className="mt-2 text-xs text-muted-foreground">
                {resumo.parcerias.acordos_ativos} acordos ativos · {brl(resumo.parcerias.acordos_valor)}
              </div>
            </Link>
          </div>
        ) : (
          <AvisoFonte>Não foi possível ler o CRM agora. Os números voltam assim que a conexão responder.</AvisoFonte>
        )}
      </Secao>

      {/* Base do ano anterior */}
      {resumo && (
        <Secao
          titulo={`Ponto de partida: ${META_ANO - 1}`}
          descricao="Prévia calculada pelo CRM a partir das cobranças da Hotmart e do Stripe. A regra de valor contratado ainda está em ajuste e pode ficar abaixo do total real de contratos."
        >
          <div className="grid gap-3 sm:grid-cols-4">
            <Kpi rotulo="Contratado (prévia)" valor={brl(antContratado)} />
            <Kpi rotulo="Recebido" valor={brl(antRecebido)} />
            <Kpi rotulo="Ingressos Atlas" valor={num(ingressosAnterior)} />
            <Kpi rotulo="Vanguarda (contratado)" valor={brl(antMotor("vanguarda")?.contratado ?? 0)} dica={`Overpass: ${brl(antMotor("overpass_b2c")?.contratado ?? 0)}`} />
          </div>
        </Secao>
      )}
    </main>
  );
}
