import { ImageIcon, MapPin } from "lucide-react";
import { CONDICOES } from "@/types/feed";
import { cn } from "@/lib/utils";

export type RascunhoAnuncio = {
  titulo: string;
  descricao: string;
  categoria: string;
  condicao: string;
  cidade: string;
  uf: string;
  bairro: string;
  condicoes: string;
};

// Mesmo desenho do card da busca (DonationCard), preenchido enquanto a pessoa digita.
export function PreviaAnuncio({ rascunho, capa, miniaturas }: { rascunho: RascunhoAnuncio; capa?: string; miniaturas: string[] }) {
  const local = [rascunho.bairro, [rascunho.cidade, rascunho.uf].filter(Boolean).join(" / ")].filter(Boolean).join(" · ");
  const vazio = (texto: string, padrao: string) => texto.trim() || padrao;
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pré-visualização</p>
      <article aria-label="Pré-visualização do anúncio" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {capa ? (
            // eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:) antes do envio
            <img key={capa} src={capa} alt="" className="size-full animate-in fade-in-0 object-cover duration-300" />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1.5 text-slate-400">
              <ImageIcon className="size-9" aria-hidden="true" />
              <span className="text-sm">A primeira foto vira a capa</span>
            </div>
          )}
          {miniaturas.length > 1 && (
            <span className="absolute bottom-2 right-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-xs font-semibold text-white">1/{miniaturas.length}</span>
          )}
        </div>
        <div className="space-y-2 p-4">
          <p className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", rascunho.categoria ? "bg-sky-50 text-blue-900" : "bg-slate-100 text-slate-400")}>
            {vazio(rascunho.categoria, "Categoria")}
          </p>
          <h3 className={cn("break-words text-lg font-bold leading-snug", rascunho.titulo.trim() ? "text-slate-950" : "text-slate-300")}>
            {vazio(rascunho.titulo, "Título do seu anúncio")}
          </h3>
          <p className="text-sm text-slate-600">{CONDICOES[rascunho.condicao as keyof typeof CONDICOES] ?? "Condição não informada"}</p>
          <p className="flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin className="size-4 shrink-0 text-blue-800" aria-hidden="true" />
            {local || "Localização"}
          </p>
        </div>
        <div className="space-y-3 border-t border-slate-100 p-4 text-sm">
          <p className={cn("line-clamp-4 whitespace-pre-line break-words", rascunho.descricao.trim() ? "text-slate-700" : "text-slate-300")}>
            {vazio(rascunho.descricao, "A descrição aparece aqui. Conte o estado do item, medidas e o que acompanha.")}
          </p>
          {rascunho.condicoes.trim() && (
            <p className="rounded-xl bg-amber-50 p-3 text-amber-950"><span className="font-semibold">Condições: </span>{rascunho.condicoes}</p>
          )}
          {miniaturas.length > 1 && (
            <div className="flex gap-1.5">
              {miniaturas.map((url, indice) => (
                // eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:) antes do envio
                <img key={url} src={url} alt="" className={cn("size-11 rounded-lg object-cover", indice === 0 && "ring-2 ring-blue-600 ring-offset-1")} />
              ))}
            </div>
          )}
        </div>
      </article>
      <p className="text-xs text-slate-500">É assim que o anúncio aparece na busca e na página do item.</p>
    </div>
  );
}
