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

  // A sidebar da Central lista as páginas da Central, não as do Brand Doc.
  const nav = SETORES.map((s) => ({
    slug: s.slug,
    title: s.nome,
    segments: [s.slug],
    files: [{ slug: s.slug, title: s.nome, segments: [s.slug] }],
    children: [],
  }));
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
