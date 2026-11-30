import { fotoFeed } from "@/lib/feed";
import type { ResumoLanding } from "@/lib/landing";
import { JornadaPalco } from "./jornada-palco";
import { LandingAbertura } from "./landing-abertura";
import { LandingCategorias } from "./landing-categorias";
import { LandingChamada } from "./landing-chamada";
import { LandingVitrine } from "./landing-vitrine";
import estilos from "./landing.module.css";

// resumo null significa que a API de doações falhou; a página continua de pé.
export function PublicHomeContent({ resumo }: { resumo: ResumoLanding | null }) {
  const destaque = resumo?.destaque ?? null;
  return (
    <div className={estilos.raiz}>
      <JornadaPalco
        abertura={<LandingAbertura numeros={resumo?.numeros ?? null} />}
        item={destaque}
        src={destaque ? fotoFeed(destaque) : undefined}
      />
      <LandingVitrine itens={resumo?.vitrine ?? []} indisponivel={resumo === null} />
      <LandingCategorias categorias={resumo?.categorias ?? []} />
      <LandingChamada />
    </div>
  );
}
