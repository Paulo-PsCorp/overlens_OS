"use client";

import { Area, Bar, BarChart, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

const compacto = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("pt-BR");

export interface Serie {
  chave: string;
  rotulo: string;
  /** Variável CSS da paleta da Central, ex.: "var(--viz-1)". */
  cor: string;
}

type Formato = "brl" | "num";

function fmt(v: number, formato: Formato) {
  return formato === "brl" ? brl.format(v) : num.format(v);
}

function fmtEixo(v: number, formato: Formato) {
  return formato === "brl" ? `R$ ${compacto.format(v)}` : compacto.format(v);
}

function Legenda({ series }: { series: Serie[] }) {
  if (series.length < 2) return null;
  return (
    <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-surface-300">
      {series.map((s) => (
        <span key={s.chave} className="flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-sm" style={{ background: s.cor }} aria-hidden />
          {s.rotulo}
        </span>
      ))}
    </div>
  );
}

function configDe(series: Serie[]): ChartConfig {
  return Object.fromEntries(series.map((s) => [s.chave, { label: s.rotulo, color: s.cor }]));
}

/** Barras empilhadas (ou simples, com uma série). Tooltip por coluna e legenda a partir de 2 séries. */
export function BarrasEmpilhadas({
  dados,
  categoria,
  series,
  formato = "brl",
  altura = 260,
  rotuloAcessivel,
}: {
  dados: Record<string, string | number>[];
  categoria: string;
  series: Serie[];
  formato?: Formato;
  altura?: number;
  rotuloAcessivel: string;
}) {
  const config = configDe(series);
  return (
    <figure aria-label={rotuloAcessivel} className="central-viz">
      <Legenda series={series} />
      <ChartContainer config={config} className="aspect-auto w-full" style={{ height: altura }}>
        <BarChart data={dados} margin={{ left: 4, right: 8, top: 8, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} strokeOpacity={0.25} />
          <XAxis dataKey={categoria} tickLine={false} axisLine={false} tickMargin={8} className="font-heading uppercase" />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={formato === "brl" ? 80 : 48}
            tickFormatter={(v: number) => fmtEixo(v, formato)}
            className="font-heading uppercase"
          />
          <ChartTooltip
            cursor={{ fillOpacity: 0.08 }}
            content={
              <ChartTooltipContent
                formatter={(value, name, item) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="flex items-center gap-1.5 text-surface-300">
                      <span className="inline-block size-2 rounded-sm" style={{ background: item.color }} aria-hidden />
                      {config[String(name)]?.label}
                    </span>
                    <span className="font-heading font-medium uppercase tabular-nums">{fmt(Number(value), formato)}</span>
                  </div>
                )}
              />
            }
          />
          {series.map((s, i) => (
            <Bar
              key={s.chave}
              dataKey={s.chave}
              stackId="a"
              fill={`var(--color-${s.chave})`}
              stroke="var(--background)"
              strokeWidth={series.length > 1 ? 1 : 0}
              radius={i === series.length - 1 ? [4, 4, 0, 0] : 0}
            />
          ))}
        </BarChart>
      </ChartContainer>
    </figure>
  );
}

export interface PontoRitmo {
  mes: string;
  planejado: number;
  realizado: number | null;
}

/** Acumulado do ano: área do plano e linha do contratado. */
export function RitmoChart({ dados }: { dados: PontoRitmo[] }) {
  const series: Serie[] = [
    { chave: "planejado", rotulo: "Planejado (acumulado)", cor: "var(--surface-400)" },
    { chave: "realizado", rotulo: "Contratado (acumulado)", cor: "var(--viz-1)" },
  ];
  const config = configDe(series);
  return (
    <figure aria-label="Contratado acumulado contra o plano acumulado, mês a mês" className="central-viz">
      <Legenda series={series} />
      <ChartContainer config={config} className="aspect-auto h-72 w-full">
        <ComposedChart data={dados} margin={{ left: 4, right: 16, top: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="central-plano" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--surface-400)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--surface-400)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeOpacity={0.25} />
          <XAxis dataKey="mes" tickLine={false} axisLine={false} tickMargin={8} className="font-heading uppercase" />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={80}
            tickFormatter={(v: number) => fmtEixo(v, "brl")}
            className="font-heading uppercase"
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) => (
                  <div className="flex w-full justify-between gap-4">
                    <span className="text-surface-300">{config[String(name)]?.label}</span>
                    <span className="font-heading font-medium uppercase tabular-nums">{brl.format(Number(value))}</span>
                  </div>
                )}
              />
            }
          />
          <Area
            dataKey="planejado"
            type="monotone"
            stroke="var(--surface-400)"
            strokeWidth={2}
            strokeDasharray="5 4"
            fill="url(#central-plano)"
          />
          <Line
            dataKey="realizado"
            type="monotone"
            stroke="var(--viz-1)"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "var(--viz-1)", stroke: "var(--background)", strokeWidth: 2 }}
            connectNulls={false}
          />
        </ComposedChart>
      </ChartContainer>
    </figure>
  );
}
