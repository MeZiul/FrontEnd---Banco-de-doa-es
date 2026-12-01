"use client";

import { useState, useTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Globe, Mail, MapPin, UserRound } from "lucide-react";
import { atualizarReporteAction, type AdminReporte } from "@/app/(protected)/admin/problemas/actions";
import { CATEGORIAS_REPORTE, STATUS_REPORTE, type StatusReporte } from "@/lib/reportes";
import { cn } from "@/lib/utils";

const CORES: Record<StatusReporte, string> = {
  NOVO: "border-blue-200 bg-blue-50 text-blue-800",
  EM_ANALISE: "border-amber-200 bg-amber-50 text-amber-900",
  RESOLVIDO: "border-emerald-200 bg-emerald-50 text-emerald-800",
  DESCARTADO: "border-slate-200 bg-slate-100 text-slate-600",
};

const data = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Cuiaba" });

export function AdminReporteCard({ reporte }: { reporte: AdminReporte }) {
  const cliente = useQueryClient();
  const [status, setStatus] = useState<StatusReporte>(reporte.status);
  const [nota, setNota] = useState(reporte.nota_admin ?? "");
  const [mensagem, setMensagem] = useState<{ texto: string; erro: boolean } | null>(null);
  const [pendente, iniciar] = useTransition();
  const alterado = status !== reporte.status || nota !== (reporte.nota_admin ?? "");

  function salvar() {
    setMensagem(null);
    iniciar(async () => {
      try {
        await atualizarReporteAction(reporte._id, { status, nota_admin: nota });
        setMensagem({ texto: "Relato atualizado.", erro: false });
        await cliente.invalidateQueries({ queryKey: ["admin", "reportes"] });
      } catch (erro) {
        setMensagem({ texto: erro instanceof Error ? erro.message : "Não foi possível salvar.", erro: true });
      }
    });
  }

  return (
    <article className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{CATEGORIAS_REPORTE[reporte.categoria] ?? reporte.categoria}</p>
          <p className="mt-0.5 text-xs text-slate-500">{data.format(new Date(reporte.data_criacao))}</p>
        </div>
        <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold", CORES[reporte.status])}>{STATUS_REPORTE[reporte.status]}</span>
      </header>

      <p className="whitespace-pre-line break-words text-sm text-slate-800">{reporte.descricao}</p>

      {reporte.passos && (
        <details className="group rounded-xl bg-slate-50 px-3 py-2 text-sm">
          <summary className="flex cursor-pointer list-none items-center gap-1 font-semibold text-slate-700 [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" /> Passos para reproduzir
          </summary>
          <p className="mt-2 whitespace-pre-line break-words text-slate-700">{reporte.passos}</p>
        </details>
      )}

      <dl className="grid gap-x-4 gap-y-1.5 text-xs text-slate-600 sm:grid-cols-2">
        <div className="flex items-center gap-1.5"><UserRound className="size-3.5 shrink-0" aria-hidden="true" /><dt className="sr-only">Quem relatou</dt><dd className="truncate">{reporte.usuario ? `${reporte.usuario.nome} (${reporte.usuario.email})` : "Visitante sem conta"}</dd></div>
        {reporte.email_contato && <div className="flex items-center gap-1.5"><Mail className="size-3.5 shrink-0" aria-hidden="true" /><dt className="sr-only">E-mail de retorno</dt><dd><a href={`mailto:${reporte.email_contato}`} className="text-blue-800 underline-offset-2 hover:underline">{reporte.email_contato}</a></dd></div>}
        {reporte.pagina && <div className="flex items-center gap-1.5"><MapPin className="size-3.5 shrink-0" aria-hidden="true" /><dt className="sr-only">Página</dt><dd className="truncate">{reporte.pagina}</dd></div>}
        {reporte.navegador && <div className="flex items-center gap-1.5 sm:col-span-2"><Globe className="size-3.5 shrink-0" aria-hidden="true" /><dt className="sr-only">Navegador</dt><dd className="truncate" title={reporte.navegador}>{reporte.navegador}</dd></div>}
      </dl>

      <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-end">
        <label className="text-xs font-semibold text-slate-700">
          Status
          <select value={status} onChange={(evento) => setStatus(evento.target.value as StatusReporte)} disabled={pendente} className="mt-1 block h-9 rounded-md border border-slate-300 bg-white px-2 text-sm font-normal">
            {Object.entries(STATUS_REPORTE).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
        </label>
        <label className="min-w-0 flex-1 text-xs font-semibold text-slate-700">
          Nota interna
          <input value={nota} onChange={(evento) => setNota(evento.target.value)} maxLength={1000} placeholder="O que foi feito ou por que foi descartado" disabled={pendente} className="mt-1 block h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm font-normal" />
        </label>
        <button type="button" onClick={salvar} disabled={pendente || !alterado} className="h-9 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
          {pendente ? "Salvando…" : "Salvar"}
        </button>
      </div>
      {mensagem && <p role={mensagem.erro ? "alert" : "status"} className={mensagem.erro ? "text-sm text-red-700" : "text-sm text-emerald-700"}>{mensagem.texto}</p>}
    </article>
  );
}
