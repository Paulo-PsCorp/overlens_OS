import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Topbar, TopbarBreadcrumb, TopbarActions } from "@/components/ui/topbar";
import { SystemSidebar } from "@/components/doc-sidebar";
import { getChatConversations } from "@/lib/chat-conversations";
import { AppSwitcher } from "@/components/app-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppNotifications } from "@/components/app-notifications";
import { CommandPaletteIconButton } from "@/components/command-palette";
import { AccessRestricted } from "@/app/_shared/access-restricted";
import { SETORES } from "@/lib/central/plano";
import { getCentralSections, type DocSection } from "@/lib/docs";
import type { NavSection } from "@/components/doc-sidebar";
import { getSystemsPagesIndex } from "@/lib/palette-index";
import { createClient } from "@/lib/supabase/server";
import { isOverlensEmail, isStaffOrAdmin } from "@/lib/route-access";

export const metadata: Metadata = {
  title: "Central da TRU",
};

export default async function CentralLayout({ children }: { children: React.ReactNode }) {
  // Reverifica no servidor, além do proxy: só equipe (@overlens.com.br, staff ou admin).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/central");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile || !isStaffOrAdmin(profile.role) || !isOverlensEmail(user.email)) {
    return <AccessRestricted label="A Central da TRU" />;
  }

  // A sidebar da Central lista as páginas da Central, não as do Brand Doc:
  // primeiro os setores, depois a documentação (OTE, metas e políticas).
  // Na sidebar, cada setor aparece pelo nome do motor de crescimento.
  const MOTOR_NA_SIDEBAR: Record<string, string> = {
    vendas: "Sales-Led Growth",
    cs: "Success-Led Growth",
    parcerias: "Partner-Led Growth",
    produto: "Product-Led Growth",
    "branding-estudio": "Brand & Content-Led Growth",
    "aquisicao-marketing": "Paid-Led Growth",
  };
  const setores: NavSection[] = SETORES.map((s) => ({
    slug: s.slug,
    title: MOTOR_NA_SIDEBAR[s.slug] ?? s.nome,
    segments: [s.slug],
    files: [{ slug: s.slug, title: MOTOR_NA_SIDEBAR[s.slug] ?? s.nome, segments: [s.slug] }],
    children: [],
  }));
  const comPrefixo = (sec: DocSection): NavSection => ({
    slug: sec.slug,
    title: sec.title,
    segments: ["documentacao", ...sec.segments],
    files: sec.files.map((f) => ({ slug: f.slug, title: f.title, segments: ["documentacao", ...f.segments] })),
    children: sec.children.map(comPrefixo),
  });
  const nav = [...setores, ...getCentralSections().map(comPrefixo)];
  await connection();
  const conversations = getChatConversations();

  return (
    <SidebarProvider defaultOpen>
      <SystemSidebar
        sections={nav}
        basePath="/central"
        title="Central da TRU"
        subtitle="Meta, setores e OTE"
        introLabel="Visão geral"
        separatorAfterIndex={SETORES.length - 1}
        conversations={conversations}
        allSections={getSystemsPagesIndex()}
      />
      <SidebarInset id="main-content">
        <Topbar>
          <TopbarBreadcrumb>
            <span className="text-sm font-medium">Central da TRU</span>
          </TopbarBreadcrumb>
          <TopbarActions>
            <CommandPaletteIconButton />
            <AppNotifications />
            <ThemeToggle />
            <AppSwitcher />
          </TopbarActions>
        </Topbar>
        <div className="flex-1 overflow-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
