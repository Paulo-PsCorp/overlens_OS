import Link from "next/link";
import { resumoCrm } from "@/lib/central/crm";
import {
  ATLAS_2027,
  COR_MOTOR,
  MESES_CURTOS,
  META_ANO,
  META_TOTAL,
  MOTORES,
  PLANO_MENSAL,
  planoDoMes,
} from "@/lib/central/plano";
import { AvisoFonte, Barra, Cartao, Kpi, Secao, brl, num, pct } from "./_components";
import { BarrasEmpilhadas, RitmoChart, type PontoRitmo } from "./charts";

export const dynamic = "force-dynamic";

function hojeSP(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
}

export default async function CentralPage() {
  const [resumo, resumoAnterior] = await Promise.all([resumoCrm(META_ANO), resumoCrm(META_ANO - 1)]);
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

  const planoPorMes = MESES_CURTOS.map((mes, i) => ({
    mes,
    vanguarda: PLANO_MENSAL.vanguarda[i],
    overpass_b2b: PLANO_MENSAL.overpass_b2b[i],
    overpass_b2c: PLANO_MENSAL.overpass_b2c[i],
  }));

  const atlasIngressos = resumo?.atlas_ingressos ?? [];
  const ingressosAno = atlasIngressos.filter((a) => a.mes.startsWith(String(META_ANO))).reduce((s, a) => s + a.ingressos, 0);
  const ingressosAnterior = atlasIngressos
    .filter((a) => a.mes.startsWith(String(META_ANO - 1)))
    .reduce((s, a) => s + a.ingressos, 0);
  const ingressosPlano = ATLAS_2027.reduce((s, a) => s + a.ingressos, 0);
  const proximoAtlas = ATLAS_2027.find((a) => (comecou ? a.mes >= mesAtual + 1 : true)) ?? null;
  const edicoes = ATLAS_2027.map((a) => ({ edicao: a.data.replace(" e ", "-"), ingressos: a.ingressos }));

  // Ano anterior mês a mês, com dados reais do CRM.
  const mesesAnt = resumoAnterior?.meses ?? [];
  const anteriorPorMes = MESES_CURTOS.map((mes, i) => {
    const chave = `${META_ANO - 1}-${String(i + 1).padStart(2, "0")}`;
    const doMes = (motor: string) =>
      mesesAnt.filter((m) => m.mes === chave && m.motor === motor).reduce((s, m) => s + m.contratado, 0);
    return { mes, vanguarda: doMes("vanguarda"), overpass_b2c: doMes("overpass_b2c"), atlas: doMes("atlas"), outros: doMes("outros") };
  });
  const anterior = resumo?.ano_anterior ?? [];
  const antContratado = anterior.reduce((s, m) => s + m.contratado, 0);
  const antRecebido = anterior.reduce((s, m) => s + m.recebido, 0);

  const vanguardaAVencer = (resumo?.cx.a_vencer ?? []).filter(
    (r) => r.produto === "Vanguarda" && r.mes >= `${META_ANO}-01` && r.mes <= `${META_ANO}-06`,
  );

  const cartoesSetor = resumo
    ? [
        {
          href: "/central/vendas",
          titulo: "Vendas",
          valor: num(resumo.vendas.abertos),
          legenda: "negócios abertos no funil",
          extra: `${resumo.vendas.ganhos_ano_anterior} ganhos em ${META_ANO - 1} · ${brl(resumo.vendas.valor_ganho_ano_anterior)}`,
        },
        {
          href: "/central/cs",
          titulo: "Customer Success",
          valor: num(resumo.cx.contas_ativas),
          legenda: `contas ativas · ${num(resumo.cx.contas_em_risco)} em risco`,
          extra: `${vanguardaAVencer.reduce((s, r) => s + r.renovacoes, 0)} Vanguardas a renovar no 1º semestre · ${brl(
            vanguardaAVencer.reduce((s, r) => s + r.valor, 0),
          )}`,
        },
        {
          href: "/central/parcerias",
          titulo: "Parcerias",
          valor: num(Object.values(resumo.parcerias.oportunidades_por_estagio).reduce((s, n) => s + n, 0)),
          legenda: "oportunidades no funil",
          extra: `${resumo.parcerias.acordos_ativos} acordos ativos · ${brl(resumo.parcerias.acordos_valor)}`,
        },
      ]
    : [];

  return (
    <main className="central-viz mx-auto max-w-6xl px-6 py-8">
      {/* Meta principal */}
      <section className="pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xs font-medium uppercase tracking-[0.2em] text-surface-300">
            Meta {META_ANO} · Over Led Growth
          </h1>
          <span className="flex items-center gap-2 text-xs text-surface-300">
            <span
              className={`inline-block size-2 rounded-full ${resumo ? "bg-[var(--viz-3)]" : "bg-[var(--viz-outros)]"}`}
              aria-hidden
            />
            {resumo
              ? `CRM ao vivo · ${new Date(resumo.gerado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`
              : "CRM indisponível"}
          </span>
        </div>
        <div className="mt-4 font-heading text-7xl font-normal uppercase leading-none tabular-nums tracking-tight text-surface-white sm:text-9xl">
          {brl(contratadoTotal)}
        </div>
        <p className="mt-3 text-lg text-surface-300">
          {superou
            ? `em contratos fechados em ${META_ANO}. A meta de ${brl(META_TOTAL)} foi superada em ${brl(contratadoTotal - META_TOTAL)}.`
            : `de ${brl(META_TOTAL)} em contratos fechados em ${META_ANO}. Faltam ${brl(falta)}.`}
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-surface-white">Contratado</span>
              <span className="font-heading uppercase tabular-nums text-surface-white">
                {brl(contratadoTotal)} · {pct(contratadoTotal / META_TOTAL)}
              </span>
            </div>
            <Barra
              valor={contratadoTotal}
              meta={META_TOTAL}
              ritmo={comecou ? ritmoHoje : undefined}
              tamanho="lg"
              rotulo="Contratado em relação à meta"
            />
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-surface-300">Recebido</span>
              <span className="font-heading uppercase tabular-nums text-surface-300">
                {brl(recebidoTotal)} · {pct(recebidoTotal / META_TOTAL)}
              </span>
            </div>
            <Barra valor={recebidoTotal} meta={META_TOTAL} tamanho="lg" cor="var(--viz-3)" rotulo="Recebido em relação à meta" />
          </div>
        </div>

        <p className="mt-5 text-xs text-surface-300">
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
              <Cartao key={m.id}>
                <div className="flex items-center gap-2">
                  <span className="inline-block size-2.5 rounded-sm" style={{ background: m.cor }} aria-hidden />
                  <span className="text-sm font-medium text-surface-white">{m.nome}</span>
                </div>
                <div className="mt-0.5 text-xs text-surface-300">{m.descricao}</div>
                <div className="mt-4 font-heading text-3xl font-semibold uppercase tabular-nums text-surface-white">{brl(valor)}</div>
                <div className="mb-3 font-heading text-xs uppercase tabular-nums text-surface-300">
                  de {brl(m.meta)} · {pct(valor / m.meta)}
                </div>
                <Barra valor={valor} meta={m.meta} tamanho="sm" cor={m.cor} rotulo={`${m.nome} em relação à meta`} />
                {m.id === "overpass_b2b" && (
                  <p className="mt-3 text-xs text-surface-300">Conta a partir do funil B2B do CRM (em criação).</p>
                )}
              </Cartao>
            );
          })}
        </div>
      </Secao>

      {/* Ritmo e plano */}
      <Secao titulo="Ritmo do ano" descricao="Contratado acumulado contra o plano (cenário sazonal).">
        <Cartao>
          <RitmoChart dados={pontos} />
        </Cartao>
      </Secao>

      <Secao titulo="Plano mês a mês" descricao="Quanto cada motor precisa contratar em cada mês para fechar os R$ 10 milhões.">
        <Cartao>
          <BarrasEmpilhadas
            dados={planoPorMes}
            categoria="mes"
            series={MOTORES.map((m) => ({ chave: m.id, rotulo: m.nome, cor: m.cor }))}
            rotuloAcessivel="Plano mensal de contratos por motor"
            altura={300}
          />
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-surface-300">Ver tabela do plano</summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-right font-heading uppercase tabular-nums">
                <thead className="text-xs text-surface-300">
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
                    <tr key={mes} className="border-t border-surface-800">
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
        </Cartao>
      </Secao>

      {/* Atlas */}
      <Secao titulo="Atlas" descricao="Dez edições em 2027. Cada ingresso entra na meta e abre o caminho para a Vanguarda.">
        <div className="grid gap-3 sm:grid-cols-3">
          <Kpi rotulo={`Ingressos ${META_ANO}`} valor={num(ingressosAno)} dica={`Plano: ${num(ingressosPlano)} em 10 edições`} cor={COR_MOTOR.atlas} />
          <Kpi rotulo="Receita de ingressos" valor={brl(porMotor("atlas", "contratado"))} dica="Entra na meta, além dos motores" cor={COR_MOTOR.atlas} />
          <Kpi
            rotulo="Próximo Atlas"
            valor={proximoAtlas ? proximoAtlas.data.replace(" e ", "-") : "Sem data"}
            dica={proximoAtlas ? `Plano: ${num(proximoAtlas.ingressos)} ingressos · ${proximoAtlas.vanguardas} Vanguardas` : undefined}
            cor={COR_MOTOR.atlas}
          />
        </div>
        <Cartao className="mt-3">
          <div className="mb-1 text-sm font-medium text-surface-white">Ingressos planejados por edição</div>
          <BarrasEmpilhadas
            dados={edicoes}
            categoria="edicao"
            series={[{ chave: "ingressos", rotulo: "Ingressos planejados", cor: COR_MOTOR.atlas }]}
            formato="num"
            rotuloAcessivel="Ingressos planejados por edição do Atlas"
            altura={220}
          />
        </Cartao>
      </Secao>

      {/* Setores */}
      <Secao titulo="Setores" descricao="Números ao vivo do CRM. Clique em um setor para ver o OTE e os indicadores.">
        {resumo ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {cartoesSetor.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="rounded-xl border border-surface-800 bg-surface-950 p-5 transition-colors hover:border-surface-500 hover:bg-surface-900"
              >
                <div className="text-[11px] font-medium uppercase tracking-wider text-surface-300">{c.titulo}</div>
                <div className="mt-2 font-heading text-4xl font-semibold uppercase tabular-nums text-surface-white">{c.valor}</div>
                <div className="text-sm text-surface-300">{c.legenda}</div>
                <div className="mt-3 border-t border-surface-800 pt-3 font-heading text-xs uppercase tabular-nums text-surface-300">
                  {c.extra}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <AvisoFonte>Não foi possível ler o CRM agora. Os números voltam assim que a conexão responder.</AvisoFonte>
        )}
      </Secao>

      {/* Ano anterior */}
      {resumo && (
        <Secao
          titulo={`Ponto de partida: ${META_ANO - 1}`}
          descricao="Prévia calculada pelo CRM a partir das cobranças da Hotmart e do Stripe. A regra de valor contratado ainda está em ajuste e pode ficar abaixo do total real de contratos."
        >
          <div className="grid gap-3 sm:grid-cols-4">
            <Kpi rotulo="Contratado (prévia)" valor={brl(antContratado)} />
            <Kpi rotulo="Recebido" valor={brl(antRecebido)} />
            <Kpi rotulo="Ingressos Atlas" valor={num(ingressosAnterior)} cor={COR_MOTOR.atlas} />
            <Kpi
              rotulo="Vanguarda (contratado)"
              valor={brl(anterior.find((m) => m.motor === "vanguarda")?.contratado ?? 0)}
              cor={COR_MOTOR.vanguarda}
            />
          </div>
          {resumoAnterior && (
            <Cartao className="mt-3">
              <div className="mb-1 text-sm font-medium text-surface-white">Contratado por mês em {META_ANO - 1}</div>
              <BarrasEmpilhadas
                dados={anteriorPorMes}
                categoria="mes"
                series={[
                  { chave: "vanguarda", rotulo: "Vanguarda", cor: COR_MOTOR.vanguarda },
                  { chave: "overpass_b2c", rotulo: "Overpass", cor: COR_MOTOR.overpass_b2c },
                  { chave: "atlas", rotulo: "Atlas", cor: COR_MOTOR.atlas },
                  { chave: "outros", rotulo: "Outros", cor: COR_MOTOR.outros },
                ]}
                rotuloAcessivel={`Contratado por mês em ${META_ANO - 1}, por produto`}
              />
            </Cartao>
          )}
        </Secao>
      )}
    </main>
  );
}
