import { cn } from "@/lib/utils";

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const NUM = new Intl.NumberFormat("pt-BR");

export function brl(v: number): string {
  return BRL.format(Math.round(v));
}

export function num(v: number): string {
  return NUM.format(Math.round(v));
}

export function pct(v: number): string {
  return `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}

/** Barra de progresso com marca opcional do ritmo planejado. */
export function Barra({
  valor,
  meta,
  ritmo,
  tamanho = "md",
  rotulo,
  cor = "var(--viz-1)",
}: {
  valor: number;
  meta: number;
  ritmo?: number;
  tamanho?: "sm" | "md" | "lg";
  rotulo: string;
  /** Cor do preenchimento: a cor do motor (paleta da Central). */
  cor?: string;
}) {
  const p = meta > 0 ? Math.min(valor / meta, 1) : 0;
  const r = ritmo !== undefined && meta > 0 ? Math.min(ritmo / meta, 1) : undefined;
  const h = tamanho === "lg" ? "h-2.5" : tamanho === "md" ? "h-3" : "h-2";
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={meta}
      aria-valuenow={Math.round(valor)}
      aria-valuetext={`${brl(valor)} de ${brl(meta)} (${pct(valor / meta)})`}
      className={cn("central-viz relative w-full overflow-visible rounded-full bg-surface-800", h)}
    >
      <div className="h-full rounded-full transition-[width]" style={{ width: `${p * 100}%`, background: cor, minWidth: p > 0 ? 6 : 0 }} />
      {r !== undefined && r > 0 && (
        <div
          className="absolute -top-1 -bottom-1 w-0.5 rounded bg-foreground"
          style={{ left: `calc(${r * 100}% - 1px)` }}
          title={`Ritmo planejado até hoje: ${brl(ritmo!)}`}
        />
      )}
    </div>
  );
}

export function Kpi({
  rotulo,
  valor,
  dica,
  pendente,
  cor,
}: {
  rotulo: string;
  valor: string;
  dica?: string;
  pendente?: boolean;
  /** Marca de identidade (cor do motor) ao lado do rótulo. */
  cor?: string;
}) {
  return (
    <div className="central-viz rounded-xl border border-surface-800 bg-surface-950 p-4">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-surface-300">
        {cor && <span className="inline-block size-2 rounded-sm" style={{ background: cor }} aria-hidden />}
        {rotulo}
      </div>
      <div className={cn("mt-2 font-heading text-3xl font-semibold uppercase tabular-nums text-surface-white", pendente && "text-xl text-surface-300")}>{valor}</div>
      {dica && <div className="mt-1 text-xs text-surface-300">{dica}</div>}
    </div>
  );
}

export function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-heading text-xl font-semibold">{titulo}</h2>
      {descricao && <p className="mt-1 text-sm text-surface-300">{descricao}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Cartao({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-surface-800 bg-surface-950 p-5", className)}>{children}</div>;
}

export function AvisoFonte({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-4 text-sm text-surface-300">{children}</div>
  );
}
