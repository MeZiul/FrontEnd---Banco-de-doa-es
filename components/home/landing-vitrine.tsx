import Link from "next/link";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { FeedPhoto } from "@/components/feed/feed-photo";
import { fotoFeed } from "@/lib/feed";
import { cn } from "@/lib/utils";
import { CONDICOES, type ItemFeed } from "@/types/feed";
import { Revelar } from "./revelar";
import estilos from "./landing.module.css";

function Peca({ item, destaque }: { item: ItemFeed; destaque: boolean }) {
  const local = [item.cidade, item.uf].filter(Boolean).join(" / ");
  return (
    <Link
      href={`/doacoes/${item._id}`}
      className={cn("group flex h-full flex-col rounded-[24px] bg-white p-2.5 shadow-[0_24px_48px_-28px_rgb(2_6_23/0.7)] transition-transform duration-500 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0", estilos.foto)}
    >
      <div className={cn("relative overflow-hidden rounded-[18px] bg-slate-200", destaque && "flex-1 [&>div]:aspect-auto [&>div]:h-full [&>div]:min-h-72")}>
        <FeedPhoto src={fotoFeed(item)} titulo={item.titulo} />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-blue-950 shadow-sm">
          <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />Disponível
        </span>
      </div>
      <div className="px-2.5 pb-2.5 pt-4">
        <p className={cn("text-balance font-bold leading-snug text-blue-950 group-hover:text-blue-800", destaque ? "text-2xl tracking-[-0.02em]" : "text-lg")}>{item.titulo}</p>
        <p className="mt-1.5 flex items-center gap-1 text-sm text-slate-600"><MapPin className="size-3.5 shrink-0 text-blue-800" aria-hidden="true" />{local || "Local não informado"}</p>
        <p className="mt-0.5 text-sm text-slate-600">{CONDICOES[item.condicao_item] ?? "Condição não informada"}</p>
      </div>
    </Link>
  );
}

export function LandingVitrine({ itens, indisponivel }: { itens: ItemFeed[]; indisponivel: boolean }) {
  const bento = itens.length >= 5;
  return (
    <section aria-labelledby="vitrine-titulo" className="bg-blue-950">
      <div className="px-5 md:px-8 py-20 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="vitrine-titulo" className="max-w-2xl text-balance text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
            Doações esperando um novo endereço.
          </h2>
          <Link href="/busca" className="inline-flex min-h-11 items-center gap-2 font-semibold text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:decoration-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
            Ver todas na busca <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {indisponivel ? (
          <div role="alert" className="mt-10 rounded-[28px] bg-white p-8 ring-1 ring-amber-300 sm:p-10">
            <h3 className="text-xl font-bold text-blue-950">Não foi possível carregar as doações agora</h3>
            <p className="mt-2 max-w-xl leading-relaxed text-slate-700">Tente novamente em instantes. Você também pode abrir a busca e repetir a consulta.</p>
            <Link href="/" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-800 px-5 font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">Tentar novamente</Link>
          </div>
        ) : itens.length === 0 ? (
          <div className="mt-10 rounded-[28px] bg-white p-8 text-center ring-1 ring-slate-200 sm:p-12">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-800"><Search className="size-6" aria-hidden="true" /></span>
            <h3 className="mt-4 text-xl font-bold text-blue-950">Ainda não há doações publicadas</h3>
            <p className="mx-auto mt-2 max-w-md leading-relaxed text-slate-600">Volte em breve, ou anuncie um item que possa ajudar alguém da sua região.</p>
            <Link href="/doacoes/nova" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-amber-300 px-5 font-semibold text-blue-950 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">Anunciar uma doação</Link>
          </div>
        ) : (
          <ul className={cn("mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2", bento ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
            {itens.map((item, indice) => (
              <Revelar as="li" key={item._id} atraso={indice * 90} className={cn(bento && indice === 0 && "sm:col-span-2 lg:row-span-2")}>
                <Peca item={item} destaque={bento && indice === 0} />
              </Revelar>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
