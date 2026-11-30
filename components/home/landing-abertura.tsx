import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NumerosLanding } from "@/lib/landing";
import { NumeroRolante } from "./numero-rolante";
import estilos from "./landing.module.css";

export function LandingAbertura({ numeros }: { numeros: NumerosLanding | null }) {
  return (
    <>
      <h1 className="text-balance text-[clamp(3rem,7.2vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-blue-950">
        <span className={estilos.linha}><span>Parado aqui.</span></span>
        <span className={estilos.linha}><span>Precisado ali.</span></span>
        <span className={estilos.linha}><span className="text-blue-700">Doaí no meio.</span></span>
      </h1>

      <p className={cn("mt-7 max-w-[34rem] text-lg leading-relaxed text-slate-700 sm:text-xl", estilos.surgir)}>
        Anuncie o que você não usa mais ou encontre o que precisa, de graça e com gente da sua cidade.
      </p>

      <div className={cn("mt-9 max-w-xl", estilos.surgirTarde)}>
        <form action="/busca" method="get" role="search" aria-label="Buscar doações" className="flex gap-2 rounded-2xl bg-white p-2 shadow-[0_12px_32px_-16px_rgb(15_23_42/0.35)] ring-1 ring-slate-200 transition-shadow focus-within:ring-2 focus-within:ring-blue-700">
          <label htmlFor="busca-inicial" className="sr-only">O que você está procurando?</label>
          <span className="flex min-w-0 flex-1 items-center gap-3 pl-3">
            <Search className="size-5 shrink-0 text-blue-800" aria-hidden="true" />
            <input
              id="busca-inicial"
              name="busca"
              type="search"
              placeholder="Ex.: berço, livros, sofá"
              className="min-w-0 flex-1 bg-transparent py-3 text-base text-slate-900 caret-blue-700 outline-none placeholder:text-slate-500"
            />
          </span>
          <button type="submit" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-blue-800 px-5 font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 active:bg-blue-950">
            Buscar
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href="/doacoes/nova"
            className="group inline-flex min-h-12 items-center gap-2 rounded-xl bg-amber-300 px-5 font-semibold text-blue-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 active:bg-amber-500"
          >
            Anunciar uma doação
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <Link href="#como-funciona" className="inline-flex min-h-12 items-center font-semibold text-blue-900 underline decoration-blue-900/30 underline-offset-4 hover:decoration-blue-900">
            Ver como funciona
          </Link>
        </div>

        {numeros && numeros.doacoes > 0 && (
          <p className="mt-9 text-base text-slate-700">
            Agora no Doaí:{" "}
            <strong className="font-bold text-blue-950">
              <NumeroRolante valor={numeros.doacoes} /> {numeros.doacoes === 1 ? "doação disponível" : "doações disponíveis"}
            </strong>
            {numeros.cidades !== null && numeros.cidades > 0 && (
              <>
                {" "}em{" "}
                <strong className="font-bold text-blue-950">
                  <NumeroRolante valor={numeros.cidades} atraso={800} /> {numeros.cidades === 1 ? "cidade" : "cidades"}
                </strong>
              </>
            )}
            .
          </p>
        )}
      </div>
    </>
  );
}
