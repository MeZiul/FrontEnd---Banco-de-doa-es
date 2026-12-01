"use client";

import { useQuery } from "@tanstack/react-query";
import { parseAsInteger, useQueryStates } from "nuqs";

import { AdminCardHeader } from "@/components/admin/admin-card-header";
import { AdminReporteCard } from "@/components/admin/admin-reporte-card";
import { BarraFiltros } from "@/components/shared/barra-filtros";
import { PaginacaoLinks } from "@/components/shared/paginacao-links";
import { useFiltrosUrl } from "@/hooks/use-filtros-url";
import { FILTROS_REPORTES } from "@/lib/admin-filtros";
import { STATUS_REPORTE, type StatusReporte } from "@/lib/reportes";

import { listarReportesAction } from "./actions";

export default function AdminProblemasPage() {
  const [{ pagina, limit }, setQuery] = useQueryStates({
    pagina: parseAsInteger.withDefault(1),
    limit: parseAsInteger.withDefault(20),
  });
  const filtros = useFiltrosUrl(FILTROS_REPORTES);

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["admin", "reportes", pagina, limit, filtros],
    queryFn: () => listarReportesAction(pagina, limit, filtros),
  });

  const reportes = data?.docs ?? [];

  return (
    <div className="space-y-6">
      <AdminCardHeader />

      <div>
        <h1 className="text-xl font-bold text-slate-900">Problemas relatados</h1>
        <p className="mt-1 text-sm text-slate-500">Relatos enviados pela Central de Ajuda, de visitantes e de pessoas com conta.</p>
      </div>

      {data && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(Object.keys(STATUS_REPORTE) as StatusReporte[]).map((status) => (
            <div key={status} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{STATUS_REPORTE[status]}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{data.por_status?.[status] ?? 0}</p>
            </div>
          ))}
        </div>
      )}

      <BarraFiltros campos={FILTROS_REPORTES} id="filtros-reportes" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {data ? `${data.totalDocs} ${data.totalDocs === 1 ? "relato encontrado" : "relatos encontrados"}` : "Carregando relatos…"}
        </p>
        <label className="flex items-center gap-2 text-sm">
          Por página:
          <select value={limit} onChange={(evento) => setQuery({ limit: Number(evento.target.value), pagina: 1 })} className="rounded-md border bg-background px-3 py-2 text-sm">
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>

      {isPending && <p className="text-sm text-muted-foreground">Carregando relatos…</p>}
      {isError && <p className="text-sm text-destructive">Erro ao carregar relatos: {error.message}</p>}
      {!isPending && !isError && reportes.length === 0 && <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Nenhum relato encontrado.</p>}

      {!isError && (
        <div className="space-y-3">
          {reportes.map((reporte) => <AdminReporteCard key={`${reporte._id}-${reporte.status}-${reporte.nota_admin ?? ""}`} reporte={reporte} />)}
        </div>
      )}

      {data && (
        <PaginacaoLinks
          pagina={pagina}
          totalPaginas={data.totalPages}
          caminho="/admin/problemas"
          parametro="pagina"
          rotulo="Paginação dos relatos"
          extras={{ limit: String(limit), ...filtros }}
        />
      )}
    </div>
  );
}
