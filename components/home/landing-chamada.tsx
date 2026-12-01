import Link from "next/link";
import { ArrowRight } from "lucide-react";

const LADOS = [
  {
    titulo: "Tem algo parado em casa?",
    texto: "Uma foto, a categoria e a cidade. Em poucos minutos alguém perto já pode encontrar.",
    href: "/doacoes/nova",
    acao: "Anunciar uma doação",
    fundo: "bg-amber-300 text-blue-950",
    botao: "bg-blue-950 text-white hover:bg-blue-900",
  },
  {
    titulo: "Está precisando de algo?",
    texto: "Busque por nome, categoria e cidade, e fale direto com quem está doando.",
    href: "/busca",
    acao: "Procurar doações",
    fundo: "bg-blue-800 text-white",
    botao: "bg-white text-blue-950 hover:bg-blue-50",
  },
] as const;

export function LandingChamada() {
  return (
    <section aria-label="Comece agora" className="grid md:grid-cols-2">
      {LADOS.map(lado => (
        <div key={lado.href} className={`flex flex-col justify-between gap-10 px-6 py-16 sm:px-12 sm:py-20 lg:px-16 lg:py-24 ${lado.fundo}`}>
          <div>
            <h2 className="max-w-md text-balance text-3xl font-extrabold tracking-[-0.03em] sm:text-[2.75rem] sm:leading-[1.05]">{lado.titulo}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed opacity-90">{lado.texto}</p>
          </div>
          <Link
            href={lado.href}
            className={`group inline-flex min-h-12 w-fit items-center gap-2 rounded-xl px-6 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${lado.botao}`}
          >
            {lado.acao}
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      ))}
    </section>
  );
}
