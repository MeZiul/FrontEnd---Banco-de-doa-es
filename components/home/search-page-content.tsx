import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, X } from "lucide-react";
import type { Paginado } from "@/types/api";
import type { CategoriaFeed, FiltrosFeed, ItemFeed } from "@/types/feed";
import { fotoFeed } from "@/lib/feed";
import { cn } from "@/lib/utils";
import { DonationSearchForm } from "@/components/home/donation-search-form";
import { DonationCard } from "@/components/home/donation-card";
import { urlBuscas } from "@/components/home/search-utils";
import { PaginacaoLinks } from "@/components/shared/paginacao-links";

export function SearchPageContent({
  filtros,
  resultado,
  categorias,
  erroCategorias = false,
  anuncio,
  painel,
}: {
  filtros: FiltrosFeed;
  resultado: Paginado<ItemFeed> | null;
  categorias: CategoriaFeed[];
  erroCategorias?: boolean;
  anuncio?: string;
  painel?: ReactNode;
}) {
  const lista = (
    <div className="min-w-0 space-y-7">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300">Busca de doações</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">Encontre algo que faça diferença.</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Pesquise pelo item e ajuste a categoria, condição ou localização para refinar os resultados.</p>
      </header>

      <DonationSearchForm key={urlBuscas(filtros)} filtros={filtros} categorias={categorias} erroCategorias={erroCategorias} />

      {!resultado ? (
        <section role="alert" className="rounded-3xl border border-red-200 bg-white p-7">
          <h2 className="text-xl font-semibold text-slate-950">Não foi possível carregar os resultados</h2>
          <p className="mt-2 text-slate-600">Seus filtros foram mantidos. Tente novamente em instantes.</p>
          <Link href={urlBuscas(filtros)} className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">Tentar novamente</Link>
        </section>
      ) : (
        <section aria-labelledby="busca-resultados-titulo">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 id="busca-resultados-titulo" className="text-lg font-semibold text-slate-950 dark:text-slate-100">
              {resultado.totalDocs} {resultado.totalDocs === 1 ? "doação encontrada" : "doações encontradas"}
            </h2>
            {resultado.totalPages > 0 && <p className="text-sm text-slate-600 dark:text-slate-300">Página {resultado.page} de {resultado.totalPages}</p>}
          </div>

          {resultado.docs.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center sm:p-10">
              <h3 className="text-xl font-semibold text-slate-950">Nenhuma doação encontrada</h3>
              <p className="mx-auto mt-2 max-w-xl text-slate-600">Tente outro termo ou remova um filtro para ver mais resultados.</p>
              <Link href="/busca" className="mt-5 inline-flex min-h-10 items-center rounded-lg border border-blue-800 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-sky-50">Limpar busca</Link>
            </div>
          ) : (
            <div className={cn("grid gap-5 sm:grid-cols-2", anuncio ? "2xl:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4")}>
              {resultado.docs.map(item => (
                <DonationCard
                  key={item._id}
                  item={item}
                  src={fotoFeed(item)}
                  href={urlBuscas(filtros, filtros.page, item._id)}
                  selecionado={item._id === anuncio}
                />
              ))}
            </div>
          )}

          <div className="mt-7">
            <PaginacaoLinks
              pagina={resultado.page}
              totalPaginas={resultado.totalPages}
              caminho="/busca"
              rotulo="Paginação dos resultados"
              // Mantém os filtros da busca, no mesmo formato que urlBuscas usa.
              extras={Object.fromEntries(new URLSearchParams(urlBuscas(filtros, 1).split("?")[1]))}
            />
          </div>
        </section>
      )}
    </div>
  );

  if (!anuncio) return lista;

  return (
    <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      {lista}
      <aside
        aria-label="Anúncio selecionado"
        className="fixed inset-0 z-50 overflow-y-auto bg-white lg:sticky lg:inset-auto lg:top-24 lg:z-auto lg:max-h-[calc(100dvh-7rem)] lg:rounded-3xl lg:border lg:border-slate-200 lg:shadow-sm"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-slate-100 bg-white/95 px-4 py-2 backdrop-blur">
          <Link href={`/doacoes/${anuncio}`} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-blue-800 hover:bg-sky-50">
            <ExternalLink className="size-4" aria-hidden="true" />
            Abrir página do anúncio
          </Link>
          <Link href={urlBuscas(filtros)} scroll={false} aria-label="Fechar anúncio" className="grid size-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900">
            <X className="size-5" aria-hidden="true" />
          </Link>
        </div>
        {painel}
      </aside>
    </div>
  );
}
