"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { Check, MapPin, Pause, Play, ShieldCheck, Star } from "lucide-react";
import { FeedPhoto } from "@/components/feed/feed-photo";
import { cn } from "@/lib/utils";
import { CONDICOES, type ItemFeed } from "@/types/feed";
import estilos from "./landing.module.css";

// Os quatro momentos reais de uma doação no Doaí, na ordem em que acontecem.
export const ETAPAS = [
  { selo: "Disponível", nome: "Publicado" },
  { selo: "Interesse recebido", nome: "Interesse" },
  { selo: "Reservado", nome: "Combinado" },
  { selo: "Doado", nome: "Entregue" },
] as const;

const DURACAO_ETAPA = 2800;

function useMovimentoReduzido() {
  const [reduzido, setReduzido] = useState(false);
  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizar = () => setReduzido(consulta.matches);
    atualizar();
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);
  return reduzido;
}

function PainelEtapa({ etapa }: { etapa: number }) {
  if (etapa === 1) {
    return (
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-900" aria-hidden="true">M</span>
        <div>
          <p className="rounded-2xl rounded-tl-sm bg-slate-100 px-3.5 py-2.5 text-sm leading-snug text-slate-800">Oi! Ainda está disponível? Consigo buscar no sábado de manhã.</p>
          <p className="mt-1.5 text-xs text-slate-500">Mensagem de exemplo, enviada pelo anúncio</p>
        </div>
      </div>
    );
  }
  if (etapa === 2) {
    return (
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-900"><MapPin className="size-4" aria-hidden="true" /></span>
        <div className="text-sm leading-snug">
          <p className="font-semibold text-slate-900">Retirada combinada entre os dois</p>
          <p className="mt-0.5 text-slate-600">De dia, num local público e movimentado.</p>
        </div>
      </div>
    );
  }
  if (etapa === 3) {
    return (
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Check className="size-4" aria-hidden="true" /></span>
        <div className="text-sm leading-snug">
          <p className="font-semibold text-slate-900">Recebimento confirmado</p>
          <p className="mt-1 flex gap-0.5 text-amber-500" aria-label="Avaliação de 5 estrelas">
            {[0, 1, 2, 3, 4].map(estrela => <Star key={estrela} className={cn("size-4 fill-current", estilos.selo)} style={{ animationDelay: `${estrela * 70}ms` }} aria-hidden="true" />)}
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-blue-900"><ShieldCheck className="size-4" aria-hidden="true" /></span>
      <div className="text-sm leading-snug">
        <p className="font-semibold text-slate-900">Anúncio no ar, de graça</p>
        <p className="mt-0.5 text-slate-600">Quem está perto já encontra na busca.</p>
      </div>
    </div>
  );
}

export function JornadaCard({ item, src, etapa: etapaFixa, autoplay = false, compacto = false, className }: {
  item: ItemFeed | null;
  src?: string;
  etapa?: number;
  autoplay?: boolean;
  compacto?: boolean;
  className?: string;
}) {
  const reduzido = useMovimentoReduzido();
  const [pausado, setPausado] = useState(false);
  const [etapaAuto, setEtapaAuto] = useState(0);
  const animando = autoplay && etapaFixa === undefined && !reduzido && !pausado;

  useEffect(() => {
    if (!animando) return;
    const intervalo = window.setInterval(() => setEtapaAuto(atual => (atual + 1) % ETAPAS.length), DURACAO_ETAPA);
    return () => window.clearInterval(intervalo);
  }, [animando]);

  const etapa = etapaFixa ?? etapaAuto;
  const titulo = item?.titulo ?? "O seu anúncio pode estar aqui";
  const local = item ? [item.cidade, item.uf].filter(Boolean).join(" / ") : "Na sua cidade";
  const condicao = item ? CONDICOES[item.condicao_item] : null;

  return (
    <figure
      className={cn("rounded-[28px] bg-white p-2.5 text-slate-900 shadow-[0_30px_60px_-24px_rgb(2_6_23/0.55)]", className)}
      aria-label={`Exemplo da jornada de uma doação: ${titulo}`}
    >
      <div className={cn("relative overflow-hidden rounded-[22px] bg-slate-100", compacto && "hidden")}>
        {item ? (
          <FeedPhoto src={src} titulo={titulo} prioridade />
        ) : (
          <div className="relative aspect-[4/3] bg-[#79b8d1]">
            <Image src="/images/caixa-doacao.png" alt="" fill sizes="(max-width: 1024px) 90vw, 30vw" className="object-contain p-6" />
          </div>
        )}
        <span key={etapa} className={cn("absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-blue-950 shadow-sm", estilos.selo)}>
          {ETAPAS[etapa].selo}
        </span>
          {autoplay && etapaFixa === undefined && !reduzido && (
            <button
              type="button"
              onClick={() => setPausado(valor => !valor)}
              className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white/95 text-blue-950 shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              aria-label={pausado ? "Continuar animação" : "Pausar animação"}
            >
              {pausado ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
            </button>
          )}
      </div>

      <figcaption className={cn("px-3", compacto ? "pt-2" : "pt-4")}>
        <p className="truncate text-lg font-bold leading-tight">{titulo}</p>
        <p className="mt-1 text-sm text-slate-600">{local}{condicao ? ` · ${condicao}` : ""}</p>
      </figcaption>

      <div className="mx-3 mt-4 min-h-[4.5rem] border-t border-slate-100 pt-4" aria-hidden="true">
        <div key={etapa} className={estilos.painel}><PainelEtapa etapa={etapa} /></div>
      </div>

      <div className="px-3 pb-3 pt-4">
        <ol className="grid grid-cols-4 gap-2" aria-label="Etapas da doação">
          {ETAPAS.map((passo, indice) => (
            <li key={passo.nome} aria-current={indice === etapa ? "step" : undefined}>
              <span className="block h-1.5 overflow-hidden rounded-full bg-slate-200">
                {indice < etapa && <span className="block h-full w-full bg-blue-700" />}
                {indice === etapa && (
                  <span
                    key={`${etapa}-${animando}`}
                    className={cn("block h-full w-full bg-amber-400", animando && estilos.encher)}
                    style={{ "--duracao": `${DURACAO_ETAPA}ms` } as CSSProperties}
                  />
                )}
              </span>
              <span className={cn("mt-1.5 block text-xs font-semibold", indice <= etapa ? "text-slate-900" : "text-slate-500")}>{passo.nome}</span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
