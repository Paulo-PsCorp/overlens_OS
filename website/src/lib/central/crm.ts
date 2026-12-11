import "server-only";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";

/**
 * Leitura agregada do CRM para a Central da TRU. A TRU só recebe números: a RPC
 * `public.tru_central_resumo` (CRM, migration 0980) é SECURITY DEFINER e só aceita
 * service_role. Mesmas credenciais da lista de espera (ADR 0008).
 */

export interface MesMotor {
  mes: string;
  motor: "vanguarda" | "overpass_b2c" | "atlas" | "outros";
  contratado: number;
  recebido: number;
}

export interface ResumoCrm {
  ano: number;
  gerado_em: string;
  meses: MesMotor[];
  ano_anterior: Omit<MesMotor, "mes">[];
  atlas_ingressos: { mes: string; ingressos: number }[];
  vendas: {
    abertos: number;
    valor_aberto: number;
    ganhos_ano: number;
    valor_ganho_ano: number;
    ganhos_ano_anterior: number;
    valor_ganho_ano_anterior: number;
    ganhos_por_mes: { mes: string; negocios: number; valor: number }[];
  };
  cx: {
    contas_ativas: number;
    contas_em_risco: number;
    contas_churn: number;
    renovadas_valor: number;
    perdidas_valor: number;
    a_vencer: { mes: string; produto: string; renovacoes: number; valor: number }[];
  };
  parcerias: {
    oportunidades_por_estagio: Record<string, number>;
    acordos_ativos: number;
    acordos_valor: number;
  };
}

async function buscar(ano: number): Promise<ResumoCrm | null> {
  const url = process.env.CRM_SUPABASE_URL;
  const key = process.env.CRM_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase.rpc("tru_central_resumo", { p_ano: ano });
  if (error) {
    console.error("[central] tru_central_resumo:", error.message);
    return null;
  }
  return data as ResumoCrm;
}

/** Cache de 60s: cada venda nova aparece em até um minuto. */
export const resumoCrm = unstable_cache(buscar, ["central-resumo-crm"], {
  revalidate: 60,
  tags: ["central"],
});
