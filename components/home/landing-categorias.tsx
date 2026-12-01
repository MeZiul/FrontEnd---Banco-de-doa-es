import Link from "next/link";
import { Plus } from "lucide-react";
import type { CategoriaLanding } from "@/lib/landing";
import { Revelar } from "./revelar";

export function LandingCategorias({ categorias }: { categorias: CategoriaLanding[] }) {
  if (categorias.length === 0) return null;
  const vazias = categorias.filter(categoria => categoria.total === 0);
  const comItens = categorias.filter(categoria => categoria.total !== 0);

  return (
    <section aria-labelledby="categorias-titulo" className="bg-white">
      <div className="grid gap-10 px-5 md:px-8 py-20 sm:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="categorias-titulo" className="text-balance text-3xl font-extrabold tracking-[-0.03em] text-blue-950 sm:text-4xl">
            Procure pelo que você precisa.
          </h2>
          {vazias.length > 0 && (
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-slate-700">
              As categorias em aberto ainda não têm nenhuma doação. A primeira pode ser sua.
            </p>
          )}
        </div>

        <Revelar className="lg:col-span-8">
          <ul className="flex flex-wrap gap-3">
            {comItens.map(categoria => (
              <li key={categoria._id} className="max-w-full">
                <Link
                  href={`/busca?categoria_id=${encodeURIComponent(categoria._id)}`}
                  className="inline-flex min-h-12 items-center gap-3 rounded-full bg-blue-50 py-2 pl-5 pr-2 font-semibold text-blue-950 transition-colors hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  {categoria.nome}
                  {categoria.total !== null && (
                    <span className="grid min-w-8 place-items-center rounded-full bg-blue-800 px-2 py-1 text-sm tabular-nums text-white">
                      {categoria.total}<span className="sr-only"> {categoria.total === 1 ? "doação" : "doações"}</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
            {vazias.map(categoria => (
              <li key={categoria._id} className="max-w-full">
                <Link
                  href="/doacoes/nova"
                  className="group inline-flex min-h-12 max-w-full items-center gap-3 rounded-full border-2 border-dashed border-slate-300 py-2 pl-5 pr-2 font-semibold text-slate-700 transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  {categoria.nome}
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-sm text-slate-700 transition-colors group-hover:bg-amber-300 group-hover:text-blue-950">
                    <Plus className="size-3.5" aria-hidden="true" /> Doar a primeira
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Revelar>
      </div>
    </section>
  );
}
