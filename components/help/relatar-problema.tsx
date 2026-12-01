"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { Bug, CheckCircle2, Send } from "lucide-react";
import { enviarReporte } from "@/app/ajuda/actions";
import { CATEGORIAS_REPORTE } from "@/lib/reportes";

const campo = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-950 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:opacity-60";

// Relato de problema da Central de Ajuda: cai direto no painel do administrador.
export function RelatarProblema({ emailConta }: { emailConta?: string }) {
  const [estado, acao, pendente] = useActionState(enviarReporte, {});
  const formulario = useRef<HTMLFormElement>(null);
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
  }, [estado]);

  useEffect(() => {
    if (estado.sucesso) formulario.current?.reset();
  }, [estado]);

  return (
    <section id="relatar-problema" aria-labelledby="relatar-titulo" className="scroll-mt-24 rounded-3xl border border-amber-300 bg-amber-50 p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <Bug className="mt-0.5 size-7 shrink-0 text-amber-900" aria-hidden="true" />
        <div>
          <h2 id="relatar-titulo" className="text-lg font-bold text-slate-950">Encontrou um problema?</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">Conte o que aconteceu. O relato vai direto para a equipe que cuida da Doaí.</p>
        </div>
      </div>

      {estado.sucesso ? (
        <div role="status" className="mt-5 flex items-start gap-3 rounded-2xl bg-white p-4 text-sm text-slate-800">
          <CheckCircle2 className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <div className="space-y-2">
            <p className="font-semibold">{estado.mensagem}</p>
            <button type="button" onClick={() => location.reload()} className="font-semibold text-blue-800 underline underline-offset-4">Relatar outro problema</button>
          </div>
        </div>
      ) : (
        <form
          ref={formulario}
          // action garante um POST mesmo antes da hidratação (nunca um GET com os dados na URL).
          action={acao}
          // Com JS, o envio é manual: pela action o React limparia os campos mesmo quando o envio falha.
          onSubmit={(evento) => {
            evento.preventDefault();
            const dados = new FormData(evento.currentTarget);
            startTransition(() => acao(dados));
          }}
          className="mt-5 grid gap-4 sm:grid-cols-2"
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
      )}
    </section>
  );
}
