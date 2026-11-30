import type { Metadata } from "next";
import { PublicSiteShell } from "@/components/home/public-site-shell";
import { SearchPageContent } from "@/components/home/search-page-content";
import { lerFiltros, listarCategoriasFeed, listarFeed } from "@/lib/feed";
import { ID_DOACAO } from "@/lib/doacao-validation";
import { DetalheDoacao } from "@/components/doacoes/detalhe-doacao";

export const metadata: Metadata = { title: "Buscar doações | Doaí", description: "Busque doações por item, categoria, condição e localização." };

export default async function BuscarDoacoes({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const filtros = lerFiltros(query);
  const anuncio = typeof query.anuncio === "string" && ID_DOACAO.test(query.anuncio) ? query.anuncio : undefined;
  const [itens, categorias] = await Promise.allSettled([listarFeed(filtros), listarCategoriasFeed()]);
  const resultado = itens.status === "fulfilled" ? itens.value : null;

  return (
    <PublicSiteShell
      exploreSidebar
      categorias={categorias.status === "fulfilled" ? categorias.value : []}
    >
      <SearchPageContent
        filtros={filtros}
        resultado={resultado}
        categorias={categorias.status === "fulfilled" ? categorias.value : []}
        erroCategorias={categorias.status === "rejected"}
        anuncio={anuncio}
        painel={anuncio && <DetalheDoacao key={anuncio} id={anuncio} painel />}
      />
    </PublicSiteShell>
  );
}
