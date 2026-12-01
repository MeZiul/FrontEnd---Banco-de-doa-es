"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Bug, CheckCircle2, Send } from "lucide-react";
import { enviarReporte } from "@/app/ajuda/actions";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CATEGORIAS_REPORTE } from "@/lib/reportes";

const campo = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-950 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60";

// Botão "Relatar um problema" da Central de Ajuda: abre o formulário num popup.
// O relato cai direto no painel do administrador (Problemas).
export function RelatarProblema({ emailConta, className }: { emailConta?: string; className?: string }) {
  const [aberto, setAberto] = useState(false);
  // Cada abertura monta um formulário novo (limpo, sem a confirmação anterior).
  const [abertura, setAbertura] = useState(0);

  return (
    <>
      <button
        type="button"
        onClick={() => { setAbertura((n) => n + 1); setAberto(true); }}
        className={className}
      >
        <Bug className="size-4" aria-hidden="true" />
        Relatar um problema
      </button>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="max-w-2xl">
          <DialogHeader className="border-b border-slate-100">
            <DialogTitle className="flex items-center gap-2">
              <Bug className="size-5 text-amber-700" aria-hidden="true" />
              Relatar um problema
            </DialogTitle>
            <DialogDescription>Conte o que aconteceu. O relato vai direto para a equipe que cuida da Doaí.</DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {aberto && <FormularioRelato key={abertura} emailConta={emailConta} onFechar={() => setAberto(false)} onOutro={() => setAbertura((n) => n + 1)} />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function FormularioRelato({ emailConta, onFechar, onOutro }: { emailConta?: string; onFechar: () => void; onOutro: () => void }) {
  const [estado, acao, pendente] = useActionState(enviarReporte, {});
  const campoPagina = useRef<HTMLInputElement>(null);
  const campoNavegador = useRef<HTMLInputElement>(null);

  // Página de onde a pessoa veio e navegador ajudam a reproduzir o problema (só existem no navegador).
  useEffect(() => {
    if (campoNavegador.current) campoNavegador.current.value = navigator.userAgent;
    try {
      const anterior = document.referrer ? new URL(document.referrer) : null;
      if (campoPagina.current && !campoPagina.current.value && anterior?.origin === location.origin && anterior.pathname !== "/ajuda") {
        campoPagina.current.value = anterior.pathname;
      }
    } catch { /* referrer inválido */ }
  }, []);

  if (estado.sucesso) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-6 text-center text-sm text-slate-800">
        <CheckCircle2 className="size-10 text-emerald-600" aria-hidden="true" />
        <p className="max-w-sm text-base font-semibold">{estado.mensagem}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onFechar} className="inline-flex min-h-10 items-center rounded-xl bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900">Fechar</button>
          <button type="button" onClick={onOutro} className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">Relatar outro problema</button>
        </div>
      </div>
    );
  }

  return (
    <form
      // Envio manual: pela action o React limparia os campos mesmo quando o envio falha.
      onSubmit={(evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        startTransition(() => acao(dados));
      }}
      className="grid gap-4 sm:grid-cols-2"
      aria-busy={pendente}
    >
      <input ref={campoNavegador} type="hidden" name="navegador" />
      <label className="text-sm font-semibold text-slate-800">
        Tipo do problema
        <select name="categoria" required defaultValue="" disabled={pendente} className={campo}>
          <option value="" disabled>Selecione</option>
          {Object.entries(CATEGORIAS_REPORTE).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold text-slate-800">
        Onde aconteceu? <span className="font-normal text-slate-500">(opcional)</span>
        <input ref={campoPagina} name="pagina" maxLength={300} placeholder="Ex.: /doacoes/nova ou tela de login" disabled={pendente} className={campo} />
      </label>
      <label className="text-sm font-semibold text-slate-800 sm:col-span-2">
        O que aconteceu?
        <textarea name="descricao" required minLength={10} maxLength={2000} rows={4} placeholder="Descreva o problema e o que você esperava que acontecesse." disabled={pendente} className={campo} />
      </label>
      <label className="text-sm font-semibold text-slate-800 sm:col-span-2">
        Como chegar no problema? <span className="font-normal text-slate-500">(opcional)</span>
        <textarea name="passos" maxLength={2000} rows={3} placeholder={"1. Abri…\n2. Cliquei em…\n3. Apareceu…"} disabled={pendente} className={campo} />
      </label>
      <label className="text-sm font-semibold text-slate-800 sm:col-span-2">
        E-mail para retorno <span className="font-normal text-slate-500">(opcional)</span>
        <input name="email_contato" type="email" maxLength={254} defaultValue={emailConta} placeholder="seu@email.com" disabled={pendente} className={campo} />
      </label>
      {estado.mensagem && <p role="alert" className="text-sm font-medium text-red-700 sm:col-span-2">{estado.mensagem}</p>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pendente} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60">
          <Send className="size-4" aria-hidden="true" />
          {pendente ? "Enviando…" : "Enviar relato"}
        </button>
        <p className="text-xs text-slate-600">Também enviamos o navegador usado, para ajudar a reproduzir o problema.</p>
      </div>
    </form>
  );
}
