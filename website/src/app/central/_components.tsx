import Link from "next/link";
import { cn } from "@/lib/utils";
import { SETORES } from "@/lib/central/plano";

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

export function CentralNav({ atual }: { atual: string }) {
  const itens = [{ slug: "", nome: "Visão geral" }, ...SETORES.map((s) => ({ slug: s.slug, nome: s.nome }))];
  return (
    <nav aria-label="Setores" className="flex flex-wrap gap-1 border-b border-border pb-3">
      {itens.map((i) => {
        const ativo = i.slug === atual;
        return (
          <Link
            key={i.slug || "geral"}
            href={i.slug ? `/central/${i.slug}` : "/central"}
            aria-current={ativo ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm transition-colors",
              ativo ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
            )}
          >
            {i.nome}
          </Link>
        );
      })}
    </nav>
  );
}

/** Barra de progresso com marca opcional do ritmo planejado. */
export function Barra({
  valor,
  meta,
  ritmo,
  tamanho = "md",
  rotulo,
}: {
  valor: number;
  meta: number;
  ritmo?: number;
  tamanho?: "sm" | "md" | "lg";
  rotulo: string;
}) {
  const p = meta > 0 ? Math.min(valor / meta, 1) : 0;
  const r = ritmo !== undefined && meta > 0 ? Math.min(ritmo / meta, 1) : undefined;
  const h = tamanho === "lg" ? "h-5" : tamanho === "md" ? "h-3" : "h-2";
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={meta}
      aria-valuenow={Math.round(valor)}
      aria-valuetext={`${brl(valor)} de ${brl(meta)} (${pct(valor / meta)})`}
      className={cn("relative w-full overflow-visible rounded-full bg-surface-900", h)}
    >
      <div className="h-full rounded-full bg-[var(--chart-1)] transition-[width]" style={{ width: `${p * 100}%` }} />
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

export function Kpi({ rotulo, valor, dica, pendente }: { rotulo: string; valor: string; dica?: string; pendente?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-surface-950 p-4">
      <div className="text-xs font-medium text-muted-foreground">{rotulo}</div>
      <div className={cn("mt-1 text-2xl font-semibold tabular-nums", pendente && "text-muted-foreground")}>{valor}</div>
      {dica && <div className="mt-0.5 text-xs text-muted-foreground">{dica}</div>}
    </div>
  );
}

export function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {descricao && <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AvisoFonte({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">{children}</div>
  );
}
