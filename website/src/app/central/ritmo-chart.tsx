"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export interface PontoRitmo {
  mes: string;
  planejado: number;
  realizado: number | null;
}

const config = {
  planejado: { label: "Planejado (acumulado)", color: "var(--surface-400)" },
  realizado: { label: "Contratado (acumulado)", color: "var(--chart-1)" },
} satisfies ChartConfig;

const compacto = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export function RitmoChart({ dados }: { dados: PontoRitmo[] }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[var(--surface-400)]" aria-hidden />
          Planejado (acumulado)
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-0.5 w-5 bg-[var(--chart-1)]" aria-hidden />
          Contratado (acumulado)
        </span>
      </div>
      <ChartContainer config={config} className="aspect-auto h-72 w-full">
        <LineChart data={dados} margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeOpacity={0.3} />
          <XAxis dataKey="mes" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={80}
            tickFormatter={(v: number) => `R$ ${compacto.format(v)}`}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) => (
                  <div className="flex w-full justify-between gap-4">
                    <span className="text-muted-foreground">{config[name as keyof typeof config]?.label}</span>
                    <span className="font-medium tabular-nums">{brl.format(Number(value))}</span>
                  </div>
                )}
              />
            }
          />
          <Line
            dataKey="planejado"
            type="monotone"
            stroke="var(--color-planejado)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
          />
          <Line
            dataKey="realizado"
            type="monotone"
            stroke="var(--color-realizado)"
            strokeWidth={2}
            dot={{ r: 4 }}
            connectNulls={false}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
