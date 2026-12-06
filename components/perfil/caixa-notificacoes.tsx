"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Inbox, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { abrirNotificacao, apagarNotificacoes, limparNotificacoes, type EstadoNotificacao } from "@/app/(protected)/perfil/notificacoes/actions";
import { destinoNotificacao, type NotificacaoOrigem } from "@/lib/notificacao-destino";
import { cn } from "@/lib/utils";

export type NotificacaoCaixa = NotificacaoOrigem & {
  _id: string;
  titulo: string;
  mensagem: string;
  lida: boolean;
  data_criacao: string;
};

const formatoData = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Cuiaba" });

export function CaixaNotificacoes({ notificacoes, total }: { notificacoes: NotificacaoCaixa[]; total: number }) {
  const router = useRouter();
  const [selecionadas, setSelecionadas] = useState<Set<string>>(new Set());
  const [estado, setEstado] = useState<EstadoNotificacao>({});
  const [confirmarLimpeza, setConfirmarLimpeza] = useState(false);
  const [pendente, iniciar] = useTransition();

  const todasMarcadas = notificacoes.length > 0 && notificacoes.every((n) => selecionadas.has(n._id));
  const alternar = (id: string) => setSelecionadas((atual) => {
    const nova = new Set(atual);
    if (nova.has(id)) nova.delete(id);
    else nova.add(id);
    return nova;
  });

  function abrir(n: NotificacaoCaixa) {
    const destino = destinoNotificacao(n);
    iniciar(async () => {
      if (!n.lida) await abrirNotificacao(n._id);
      if (destino) router.push(destino);
      else router.refresh();
    });
  }

  function apagar() {
    iniciar(async () => {
      const resultado = await apagarNotificacoes([...selecionadas]);
      setEstado(resultado);
      if (resultado.sucesso) setSelecionadas(new Set());
    });
  }

  function limpar() {
    iniciar(async () => {
      const resultado = await limparNotificacoes();
      setEstado(resultado);
      setConfirmarLimpeza(false);
      if (resultado.sucesso) setSelecionadas(new Set());
    });
  }

  if (notificacoes.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <Inbox className="size-8 text-slate-300" aria-hidden="true" />
        <p className="font-medium text-slate-700">Sua caixa de entrada está vazia.</p>
        <p className="text-sm text-slate-500">Avisaremos aqui quando houver novidades sobre suas doações.</p>
        {estado.sucesso && <p role="status" className="text-sm text-green-700">{estado.sucesso}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-3" aria-busy={pendente}>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            className="size-4 accent-blue-700"
            checked={todasMarcadas}
            onChange={() => setSelecionadas(todasMarcadas ? new Set() : new Set(notificacoes.map((n) => n._id)))}
          />
          Selecionar todas
        </label>
        <Button type="button" variant="outline" disabled={pendente || selecionadas.size === 0} onClick={apagar}>
          <Trash2 className="size-4" aria-hidden="true" />
          Apagar selecionadas{selecionadas.size > 0 ? ` (${selecionadas.size})` : ""}
        </Button>
        <AlertDialog open={confirmarLimpeza} onOpenChange={(valor) => { if (!pendente) setConfirmarLimpeza(valor); }}>
          <AlertDialogTrigger render={<Button type="button" variant="ghost" className="ml-auto text-red-700 hover:bg-red-50 hover:text-red-800" disabled={pendente} />}>
            Limpar caixa de entrada
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Apagar todas as notificações?</AlertDialogTitle>
              <AlertDialogDescription>
                {total === 1 ? "Sua notificação será apagada e não poderá ser recuperada." : "Todas as suas notificações serão apagadas e não poderão ser recuperadas."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pendente}>Cancelar</AlertDialogCancel>
              <Button type="button" variant="destructive" disabled={pendente} onClick={limpar}>
                {pendente ? "Apagando…" : "Apagar tudo"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {estado.erro && <p role="alert" className="text-sm text-red-700">{estado.erro}</p>}
      {estado.sucesso && <p role="status" className="text-sm text-green-700">{estado.sucesso}</p>}

      <ul className="space-y-2">
        {notificacoes.map((n) => {
          const destino = destinoNotificacao(n);
          const marcada = selecionadas.has(n._id);
          return (
            <li
              key={n._id}
              className={cn(
                "flex items-stretch gap-1 rounded-2xl border bg-white transition-colors",
                n.lida ? "border-slate-200" : "border-blue-200 bg-blue-50/40",
                marcada && "ring-2 ring-blue-300",
              )}
            >
              <label className="flex cursor-pointer items-start px-4 pt-5">
                <span className="sr-only">Selecionar “{n.titulo}”</span>
                <input type="checkbox" className="size-4 accent-blue-700" checked={marcada} onChange={() => alternar(n._id)} />
              </label>
              <button
                type="button"
                onClick={() => abrir(n)}
                disabled={pendente}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-r-2xl py-4 pr-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait"
              >
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-center gap-2">
                    {!n.lida && <span className="size-2 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />}
                    <span className={cn("font-semibold text-slate-900", destino && "group-hover:text-blue-800")}>{n.titulo}</span>
                    {!n.lida && <span className="sr-only">(não lida)</span>}
                  </span>
                  <span className="block break-words text-sm text-slate-600">{n.mensagem}</span>
                  <time dateTime={n.data_criacao} className="block text-xs text-slate-500">{formatoData.format(new Date(n.data_criacao))}</time>
                </span>
                {destino
                  ? <ChevronRight className="size-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700" aria-hidden="true" />
                  : !n.lida && <span className="shrink-0 text-xs font-semibold text-blue-700">Marcar como lida</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
