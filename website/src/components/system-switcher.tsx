"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMounted } from "@/lib/use-mounted";
import { useAuth, canAccessRoute, type UserRole } from "@/lib/auth";
import { useSidebar } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  MdDocSolidIcon,
  MdInvoiceSolidIcon,
  MdAppsLineIcon,
  MdAllInclusiveLineIcon,
  MdCognitionLineIcon,
  MdChartLineIcon,
  MdLibrarySolidIcon,
  MdHomeSolidIcon,
  MdRegisteredLineIcon,
  SmArrowDownIosLineIcon,
  SmCheckLineIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { isOverlensEmail } from "@/lib/route-access";

/**
 * Sistemas navegáveis pelo seletor da sidebar. A ordem aqui é a ordem exibida.
 * O acesso segue as mesmas regras de rota de `canAccessRoute` — os sistemas
 * fechados aparecem desabilitados em vez de serem escondidos.
 */
export const SYSTEMS = [
  { name: "Central da TRU", href: "/central", icon: MdHomeSolidIcon },
  { name: "Business Doc", href: "/business", icon: MdInvoiceSolidIcon },
  { name: "Brand Doc", href: "/docs", icon: MdDocSolidIcon },
  { name: "Content Doc", href: "/estudio", icon: MdCognitionLineIcon },
  { name: "Growth Doc", href: "/growth", icon: MdChartLineIcon },
  { name: "Product Doc", href: "/product", icon: MdAppsLineIcon },
  { name: "Community Doc", href: "/community", icon: MdAllInclusiveLineIcon },
  { name: "Pacote Cultural", href: "/pacote", icon: MdLibrarySolidIcon },
] as const;

export type SystemEntry = (typeof SYSTEMS)[number];

/** Rotas abertas a qualquer usuário — usadas antes do perfil carregar. */
const PUBLIC_HREFS = new Set<string>(["/docs", "/pacote"]);

/**
 * Regra de acesso compartilhada entre o seletor e a command palette:
 * enquanto o perfil não carrega, só os sistemas públicos ficam liberados —
 * evita piscar opções que o usuário não pode abrir.
 */
export function canAccessSystem(
  role: UserRole | null | undefined,
  href: string,
): boolean {
  return role ? canAccessRoute(role, href) : PUBLIC_HREFS.has(href);
}

export function SystemSwitcher({ basePath }: { basePath: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const hasMounted = useMounted();
  const { state } = useSidebar();
  const [open, setOpen] = useState(false);

  const hasAccess = (href: string) =>
    canAccessSystem(hasMounted ? user?.role : null, href);

  // A Central usa a sidebar do Brand Doc; o caminho decide qual item fica marcado.
  const onCentral =
    pathname === "/central" || pathname?.startsWith("/central/");
  const onRegistros =
    pathname === "/registros" || pathname?.startsWith("/registros/");
  const isOverlens = hasMounted && !!user && isOverlensEmail(user.email);
  const current =
    (onCentral ? SYSTEMS.find((s) => s.href === "/central") : undefined) ??
    SYSTEMS.find(
      (s) => basePath === s.href || basePath.startsWith(s.href + "/"),
    ) ??
    SYSTEMS.find((s) => s.href === "/docs")!;
  const CurrentIcon = onRegistros ? MdRegisteredLineIcon : current.icon;
  const currentName = onRegistros ? "Registros" : current.name;

  // Liberados primeiro, bloqueados no fim — a ordem relativa de cada grupo
  // continua sendo a de SYSTEMS (Array.prototype.sort é estável).
  const ordered = [...SYSTEMS].sort(
    (a, b) => Number(hasAccess(b.href)) - Number(hasAccess(a.href)),
  );

  const trigger = (
    <button
      type="button"
      data-slot="system-switcher"
      aria-label={`Sistema atual: ${currentName}. Trocar de sistema`}
      className={cn(
        "bg-accent/50 dark:bg-input/30 hover:bg-accent dark:hover:bg-input/50 flex h-12 w-full items-center gap-2 rounded-field-sm pl-2.5 pr-2 text-sm text-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-foreground [&>svg]:size-6 [&>svg]:shrink-0",
        "group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-md group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:px-0! group-data-[collapsible=icon]:hover:bg-sidebar-accent",
      )}
    >
      <CurrentIcon className="text-muted-foreground" />
      <span className="flex-1 text-left group-data-[collapsible=icon]:hidden">
        {currentName}
      </span>
      <SmArrowDownIosLineIcon className="size-5! text-muted-foreground group-data-[collapsible=icon]:hidden" />
    </button>
  );

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      {state === "collapsed" ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="right" align="center">
            {currentName}
          </TooltipContent>
        </Tooltip>
      ) : (
        <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      )}
      <DropdownMenuContent
        align="start"
        // A sombra descola o menu da sidebar. No tema escuro ela precisa ser
        // quase opaca para aparecer sobre o preto; no claro, a mesma opacidade
        // viraria uma mancha — por isso o valor sobe só no escuro.
        className="w-(--radix-dropdown-menu-trigger-width) min-w-[220px] bg-surface-950 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.18)] dark:shadow-[0_16px_32px_-8px_rgba(0,0,0,0.75)]"
      >
        {ordered.map((system, index) => {
          const allowed = hasAccess(system.href);
          const isCurrent = !onRegistros && system.href === current.href;
          const SystemIcon = system.icon;
          const isCentral = system.href === "/central";
          return [
            !isCentral &&
              index > 0 &&
              ordered[index - 1].href === "/central" && [
                <DropdownMenuSeparator key="sep-docs" />,
                <DropdownMenuLabel
                  key="label-docs"
                  className="px-1.5 text-xs font-normal text-muted-foreground"
                >
                  Documentação
                </DropdownMenuLabel>,
              ],
            <DropdownMenuItem
              key={system.href}
              disabled={!allowed}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "h-10 cursor-pointer pl-1.5 text-muted-foreground",
                isCurrent && "bg-accent/50 font-medium text-foreground",
              )}
              onSelect={() => {
                if (!allowed) return;
                setOpen(false);
                router.push(system.href);
              }}
            >
              <SystemIcon
                className={cn(
                  "size-5 shrink-0",
                  isCurrent && "text-foreground",
                )}
                aria-hidden="true"
              />
              <span className="flex-1">{system.name}</span>
              {/* O fundo sozinho não diferencia do item sob o cursor. */}
              {isCurrent && (
                <SmCheckLineIcon
                  className="size-5 shrink-0"
                  aria-hidden="true"
                />
              )}
            </DropdownMenuItem>,
          ];
        })}
        {/* Registros fecha o drop, depois da documentação (só equipe). */}
        {isOverlens && [
          <DropdownMenuSeparator key="sep-registros" />,
          <DropdownMenuItem
            key="/registros"
            aria-current={onRegistros ? "page" : undefined}
            className={cn(
              "h-10 cursor-pointer pl-1.5 text-muted-foreground",
              onRegistros && "bg-accent/50 font-medium text-foreground",
            )}
            onSelect={() => {
              setOpen(false);
              router.push("/registros");
            }}
          >
            <MdRegisteredLineIcon
              className={cn(
                "size-5 shrink-0",
                onRegistros && "text-foreground",
              )}
              aria-hidden="true"
            />
            <span className="flex-1">Registros</span>
            {onRegistros && (
              <SmCheckLineIcon className="size-5 shrink-0" aria-hidden="true" />
            )}
          </DropdownMenuItem>,
        ]}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
