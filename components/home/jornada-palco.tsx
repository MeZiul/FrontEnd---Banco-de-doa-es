"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ItemFeed } from "@/types/feed";
import { JornadaCard } from "./jornada-card";
import estilos from "./landing.module.css";

const PASSOS = [
  {
    titulo: "Quem doa publica em poucos minutos.",
    texto: "Foto, categoria, estado de conservação e cidade. O anúncio entra na busca para quem está perto.",
    detalhes: ["Grátis, sem intermediário", "Aparece para quem está perto"],
  },
  {
    titulo: "Quem precisa mostra interesse.",
    texto: "Pelo próprio anúncio, com uma mensagem. Quem doa vê os interessados e escolhe para quem vai doar.",
    detalhes: ["Mensagem pelo anúncio", "Quem doa escolhe"],
  },
  {
    titulo: "Os dois combinam a retirada.",
    texto: "Com o interesse aceito, a doação fica reservada. Combinem dia, horário e um lugar público e movimentado.",
    detalhes: ["Doação reservada", "Local público, de dia"],
    link: { href: "/ajuda", rotulo: "Ver orientações de segurança" },
  },
  {
    titulo: "A doação muda de mãos.",
    texto: "Quem recebe confirma o recebimento e os dois se avaliam. A reputação fica no perfil de cada um.",
    detalhes: ["Recebimento confirmado", "Avaliação dos dois lados"],
  },
] as const;

// Primeira tela e passo a passo dividem a mesma cena: o cartão real fica fixo no
// palco azul e avança de etapa conforme o texto rola ao lado.
export function JornadaPalco({ abertura, item, src }: { abertura: ReactNode; item: ItemFeed | null; src?: string }) {
  const passos = useRef<(HTMLLIElement | null)[]>([]);
  const [etapa, setEtapa] = useState<number | undefined>(undefined);

  useEffect(() => {
    const observador = new IntersectionObserver(entradas => {
      for (const entrada of entradas) {
        if (entrada.isIntersecting) setEtapa(Number((entrada.target as HTMLElement).dataset.etapa));
      }
    }, { rootMargin: "-45% 0px -45% 0px" });
    // Antes do primeiro passo o cartão volta ao autoplay. Vale também para saltos
    // direto ao topo (Home, logo), que não disparam o observador.
    const voltarAoAutoplay = () => {
      const primeiro = passos.current[0];
      if (primeiro && primeiro.getBoundingClientRect().top > window.innerHeight * 0.55) setEtapa(undefined);
    };
    passos.current.forEach(passo => passo && observador.observe(passo));
    window.addEventListener("scroll", voltarAoAutoplay, { passive: true });
    return () => {
      observador.disconnect();
      window.removeEventListener("scroll", voltarAoAutoplay);
    };
  }, []);

  return (
    <section className="relative overflow-x-clip bg-white" aria-label="Como uma doação acontece no Doaí">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="min-w-0 px-5 md:px-8 lg:col-span-7 lg:pr-16">
          <div className="flex flex-col justify-center py-12 sm:py-16 lg:min-h-[calc(100svh-5rem)] lg:py-20">{abertura}</div>

          <div className="-mx-5 bg-blue-950 px-5 pb-12 pt-10 md:-mx-8 md:px-8 lg:hidden">
            <JornadaCard item={item} src={src} autoplay className={cn("mx-auto max-w-sm", estilos.cartao)} />
            <p className="mt-4 text-center text-sm text-blue-200">Simulação da jornada com um anúncio real do Doaí.</p>
          </div>

          <div id="como-funciona" className="scroll-mt-24 pb-16 pt-20 lg:pb-[22vh] lg:pt-10">
            <h2 className="max-w-xl text-balance text-3xl font-extrabold tracking-[-0.03em] text-blue-950 sm:text-4xl">
              Do armário de alguém até a casa de quem precisa.
            </h2>
            <ol className="mt-10 lg:mt-4">
              {PASSOS.map((passo, indice) => {
                const ativo = etapa === indice;
                return (
                  <li
                    key={passo.titulo}
                    ref={elemento => { passos.current[indice] = elemento; }}
                    data-etapa={indice}
                    className="flex gap-5 py-7 sm:gap-8 lg:min-h-[46vh] lg:items-center lg:py-0"
                  >
                    <span
                      className={cn(
                        "grid size-12 shrink-0 place-items-center rounded-full text-lg font-extrabold tabular-nums transition-colors duration-500 lg:size-16 lg:text-2xl",
                        ativo ? "bg-amber-300 text-blue-950" : "bg-blue-50 text-blue-800",
                      )}
                      aria-hidden="true"
                    >
                      {indice + 1}
                    </span>
                    <div className={cn("max-w-xl transition-opacity duration-500 lg:opacity-75", ativo && "lg:opacity-100")}>
                      <h3 className="text-balance text-[1.75rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-blue-950 sm:text-4xl lg:text-[2.75rem]">
                        <span className="sr-only">Passo {indice + 1} de {PASSOS.length}: </span>{passo.titulo}
                      </h3>
                      <p className="mt-4 text-lg leading-relaxed text-slate-700 lg:text-xl">{passo.texto}</p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {passo.detalhes.map(detalhe => (
                          <li key={detalhe} className="rounded-full bg-blue-50 px-3.5 py-1.5 text-sm font-semibold text-blue-900">{detalhe}</li>
                        ))}
                      </ul>
                      {"link" in passo && (
                        <Link href={passo.link.href} className="mt-4 inline-flex min-h-10 items-center gap-2 font-semibold text-blue-800 underline decoration-blue-800/30 underline-offset-4 hover:decoration-blue-800">
                          {passo.link.rotulo} <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="relative hidden lg:col-span-5 lg:block">
          <div className="absolute inset-0 rounded-bl-[48px] bg-blue-950" aria-hidden="true" />
          <div className="sticky top-20 flex h-[calc(100svh-5rem)] items-center justify-center px-10 xl:px-14">
            <div className="w-full max-w-[25rem]">
              <JornadaCard item={item} src={src} etapa={etapa} autoplay className={cn("relative w-full", estilos.cartao)} />
              <p className="mt-4 text-center text-sm text-blue-200">Simulação da jornada com um anúncio real do Doaí.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
