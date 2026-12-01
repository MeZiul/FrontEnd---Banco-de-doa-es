import { redirect } from "next/navigation";
import { PublicSiteShell } from "@/components/home/public-site-shell";
import { PublicHomeContent } from "@/components/home/public-home-content";
import { urlBuscas } from "@/components/home/search-utils";
import { lerFiltros, listarCategoriasFeed, listarDoacoesLanding } from "@/lib/feed";
import { resumirDoacoes } from "@/lib/landing";

const parametrosDeBusca = ["busca", "categoria_id", "cidade", "uf", "condicao_item", "ordenacao", "page"] as const;

export default async function Home({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  if (parametrosDeBusca.some(parametro => Object.hasOwn(query, parametro))) {
    redirect(urlBuscas(lerFiltros(query)));
  }

  const [feed, categorias] = await Promise.allSettled([listarDoacoesLanding(), listarCategoriasFeed()]);
  const resumo = feed.status === "fulfilled"
    ? resumirDoacoes(feed.value, categorias.status === "fulfilled" ? categorias.value : [])
    : null;

  return (
    <PublicSiteShell larguraTotal>
      <PublicHomeContent resumo={resumo} />
    </PublicSiteShell>
  );
}
