"use server";

import { fetchApiAutenticado } from "@/lib/auth-server";
import { FILTROS_REPORTES, filtrosValidos } from "@/lib/admin-filtros";
import { STATUS_REPORTE, type CategoriaReporte, type StatusReporte } from "@/lib/reportes";
import type { DadosPaginados } from "@/app/(protected)/admin/denuncias/actions";

export interface AdminReporte {
  _id: string;
  categoria: CategoriaReporte;
  status: StatusReporte;
  descricao: string;
  passos: string | null;
  pagina: string | null;
  email_contato: string | null;
  navegador: string | null;
  nota_admin: string | null;
  data_criacao: string;
  usuario: { _id?: string; id?: string; nome: string; email: string } | null;
}

export type ListaReportes = DadosPaginados<AdminReporte> & { por_status: Partial<Record<StatusReporte, number>> };

const LIMITES = [10, 20, 50];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listarReportesAction(pagina: number, limit: number, filtros: Record<string, unknown> = {}): Promise<ListaReportes> {
  if (!Number.isSafeInteger(pagina) || pagina < 1) throw new Error("Página inválida.");
  if (!LIMITES.includes(limit)) throw new Error("Limite de registros inválido.");
  return fetchApiAutenticado<ListaReportes>("admin/reportes", {
    // Argumento de Server Action vem do navegador: só passam filtros conhecidos.
    params: { page: pagina, limit, ...filtrosValidos(FILTROS_REPORTES, filtros) },
    signal: AbortSignal.timeout(10000),
  });
}

export async function atualizarReporteAction(id: string, dados: { status: StatusReporte; nota_admin: string }) {
  if (!UUID.test(id)) throw new Error("Relato inválido.");
  if (!Object.hasOwn(STATUS_REPORTE, dados.status)) throw new Error("Status inválido.");
  return fetchApiAutenticado<AdminReporte>(`admin/reportes/${id}`, {
    metodo: "PATCH",
    body: { status: dados.status, nota_admin: dados.nota_admin.trim().slice(0, 1000) },
    signal: AbortSignal.timeout(10000),
  });
}
