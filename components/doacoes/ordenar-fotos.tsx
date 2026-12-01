"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type FotoLocal = { id: string; url: string; nome: string };

type Ponteiro = { pegaX: number; pegaY: number; x: number; y: number };

const MOLA = "translate 240ms cubic-bezier(0.2, 0.8, 0.2, 1), scale 160ms ease-out, box-shadow 160ms ease-out";

// Grade de fotos que se reordena segurando e arrastando (mouse ou toque).
// A foto segurada cresce e segue o ponteiro; as outras balançam e abrem espaço
// (animação FLIP). A primeira é a capa. Setas do teclado também reordenam.
export function OrdenarFotos({ fotos, maximo, desabilitado, onOrdenar, onRemover, onAdicionar }: {
  fotos: FotoLocal[];
  maximo: number;
  desabilitado?: boolean;
  onOrdenar: (fotos: FotoLocal[]) => void;
  onRemover: (id: string) => void;
  onAdicionar: () => void;
}) {
  const grade = useRef<HTMLUListElement>(null);
  const itens = useRef(new Map<string, HTMLLIElement>());
  const posicoesAntes = useRef<Map<string, { left: number; top: number }> | null>(null);
  // Só o id fica no estado; a posição do ponteiro vive num ref e move a foto direto no estilo.
  const [arraste, setArraste] = useState<{ id: string } | null>(null);
  const ponteiro = useRef<Ponteiro | null>(null);

  function seguirPonteiro(id: string) {
    const el = itens.current.get(id);
    const p = ponteiro.current;
    if (el && p) el.style.translate = `${p.x - p.pegaX - el.offsetLeft}px ${p.y - p.pegaY - el.offsetTop}px`;
  }
  const [anuncio, setAnuncio] = useState("");

  const lerPosicoes = () => new Map([...itens.current].map(([id, el]) => [id, { left: el.offsetLeft, top: el.offsetTop }]));

  function reordenar(id: string, destino: number) {
    const origem = fotos.findIndex((f) => f.id === id);
    if (origem < 0 || destino === origem || destino < 0 || destino >= fotos.length) return;
    posicoesAntes.current = lerPosicoes();
    const nova = [...fotos];
    const [movida] = nova.splice(origem, 1);
    nova.splice(destino, 0, movida);
    onOrdenar(nova);
    setAnuncio(`${movida.nome}: posição ${destino + 1} de ${nova.length}${destino === 0 ? ", agora é a capa" : ""}.`);
  }

  // FLIP: quem mudou de lugar parte da posição antiga e desliza até a nova.
  useLayoutEffect(() => {
    const antes = posicoesAntes.current;
    posicoesAntes.current = null;
    if (!antes) return;
    // A foto arrastada mudou de vaga: recalcula para continuar colada no ponteiro.
    if (arraste) seguirPonteiro(arraste.id);
    for (const [id, el] of itens.current) {
      if (id === arraste?.id) continue;
      const anterior = antes.get(id);
      if (!anterior) continue;
      const dx = anterior.left - el.offsetLeft;
      const dy = anterior.top - el.offsetTop;
      if (!dx && !dy) continue;
      el.style.transition = "none";
      el.style.translate = `${dx}px ${dy}px`;
      requestAnimationFrame(() => {
        el.style.transition = MOLA;
        el.style.translate = "0px 0px";
      });
    }
  }, [fotos, arraste]);

  function ponto(evento: React.PointerEvent) {
    const caixa = grade.current!.getBoundingClientRect();
    return { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
  }

  function iniciar(evento: React.PointerEvent<HTMLLIElement>, id: string) {
    if (desabilitado || evento.button !== 0 || (evento.target as Element).closest("button")) return;
    const el = itens.current.get(id)!;
    const { x, y } = ponto(evento);
    // Mantém o arraste mesmo se o ponteiro sair da foto; alguns ponteiros sintéticos não aceitam captura.
    try { evento.currentTarget.setPointerCapture(evento.pointerId); } catch { /* segue sem captura */ }
    el.style.transition = "scale 160ms ease-out, box-shadow 160ms ease-out";
    ponteiro.current = { pegaX: x - el.offsetLeft, pegaY: y - el.offsetTop, x, y };
    setArraste({ id });
  }

  function mover(evento: React.PointerEvent<HTMLLIElement>) {
    const p = ponteiro.current;
    if (!arraste || !p) return;
    const { x, y } = ponto(evento);
    p.x = x;
    p.y = y;
    seguirPonteiro(arraste.id);
    // O destino é a foto sob o centro da que está sendo arrastada.
    const atual = itens.current.get(arraste.id);
    const meio = { x: x - p.pegaX + (atual?.offsetWidth ?? 0) / 2, y: y - p.pegaY + (atual?.offsetHeight ?? 0) / 2 };
    fotos.forEach((foto, indice) => {
      if (foto.id === arraste.id) return;
      const el = itens.current.get(foto.id);
      if (el && meio.x >= el.offsetLeft && meio.x <= el.offsetLeft + el.offsetWidth && meio.y >= el.offsetTop && meio.y <= el.offsetTop + el.offsetHeight) {
        reordenar(arraste.id, indice);
      }
    });
  }

  function soltar() {
    if (!arraste) return;
    const el = itens.current.get(arraste.id);
    if (el) {
      el.style.transition = MOLA;
      el.style.translate = "0px 0px";
    }
    ponteiro.current = null;
    setArraste(null);
  }

  function teclado(evento: React.KeyboardEvent, indice: number, id: string) {
    if (evento.key === "ArrowLeft" || evento.key === "ArrowUp") { evento.preventDefault(); reordenar(id, indice - 1); }
    if (evento.key === "ArrowRight" || evento.key === "ArrowDown") { evento.preventDefault(); reordenar(id, indice + 1); }
    if (evento.key === "Delete" || evento.key === "Backspace") { evento.preventDefault(); onRemover(id); }
  }

  return (
    <div>
      <p id="ordem-fotos-ajuda" className="mb-2 text-xs font-normal text-slate-500">
        Segure e arraste para mudar a ordem. A primeira foto é a capa. No teclado, use as setas.
      </p>
      <ul ref={grade} className="relative grid grid-cols-3 gap-2.5 sm:grid-cols-5" aria-describedby="ordem-fotos-ajuda">
        {fotos.map((foto, indice) => {
          const ativo = arraste?.id === foto.id;
          return (
            <li
              key={foto.id}
              ref={(no) => { if (no) itens.current.set(foto.id, no); else itens.current.delete(foto.id); }}
              tabIndex={desabilitado ? -1 : 0}
              aria-label={`${indice === 0 ? "Capa: " : ""}foto ${indice + 1} de ${fotos.length}, ${foto.nome}`}
              onPointerDown={(evento) => iniciar(evento, foto.id)}
              onPointerMove={mover}
              onPointerUp={soltar}
              onPointerCancel={soltar}
              onKeyDown={(evento) => teclado(evento, indice, foto.id)}
              style={{ animationDelay: `${(indice % 3) * -90}ms` }}
              className={cn(
                "group relative aspect-square touch-none select-none overflow-hidden rounded-xl bg-slate-100 outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-blue-600",
                desabilitado ? "cursor-default opacity-70" : "cursor-grab",
                ativo && "z-20 cursor-grabbing scale-110 shadow-2xl shadow-slate-900/25 ring-2 ring-blue-500",
                arraste && !ativo && "animate-[balancar_280ms_ease-in-out_infinite] motion-reduce:animate-none",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:) antes do envio */}
              <img src={foto.url} alt="" draggable={false} className="pointer-events-none size-full object-cover" />
              {indice === 0 && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-blue-800 px-2 py-0.5 text-[11px] font-semibold text-white shadow">Capa</span>
              )}
              <button
                type="button"
                onClick={() => onRemover(foto.id)}
                disabled={desabilitado}
                aria-label={`Remover ${foto.nome}`}
                className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-slate-900/70 text-white opacity-0 transition-opacity hover:bg-slate-900 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between opacity-0 transition-opacity group-focus-within:opacity-100">
                <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => reordenar(foto.id, indice - 1)} disabled={indice === 0} className="grid size-6 place-items-center rounded-full bg-white/90 text-slate-700 disabled:invisible"><ChevronLeft className="size-4" /></button>
                <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => reordenar(foto.id, indice + 1)} disabled={indice === fotos.length - 1} className="grid size-6 place-items-center rounded-full bg-white/90 text-slate-700 disabled:invisible"><ChevronRight className="size-4" /></button>
              </div>
            </li>
          );
        })}
        {fotos.length < maximo && (
          <li>
            <button
              type="button"
              onClick={onAdicionar}
              disabled={desabilitado}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-400 hover:bg-sky-50 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-50"
            >
              <ImagePlus className="size-6" aria-hidden="true" />
              {fotos.length === 0 ? "Adicionar fotos" : "Mais fotos"}
              <span className="font-normal text-slate-500">{fotos.length}/{maximo}</span>
            </button>
          </li>
        )}
      </ul>
      <p aria-live="polite" className="sr-only">{anuncio}</p>
    </div>
  );
}
