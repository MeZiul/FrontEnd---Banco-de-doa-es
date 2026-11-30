import type { Paginado } from "@/types/api";
import type { CategoriaFeed, ItemFeed } from "@/types/feed";

export type NumerosLanding = { doacoes: number; cidades: number | null };
export type CategoriaLanding = CategoriaFeed & { total: number | null };

export type ResumoLanding = {
  destaque: ItemFeed | null;
  vitrine: ItemFeed[];
  numeros: NumerosLanding;
  categorias: CategoriaLanding[];
};

const TAMANHO_VITRINE = 5;

// O destaque já aparece no palco da jornada; na vitrine ele vai para o fim
// (ou sai, quando há itens suficientes) para não repetir o mesmo objeto.
function montarVitrine(docs: ItemFeed[], destaque: ItemFeed | null) {
  const outros = docs.filter(item => item !== destaque);
  const lista = outros.length >= TAMANHO_VITRINE || !destaque ? outros : [...outros, destaque];
  return lista.slice(0, TAMANHO_VITRINE);
}

// Resume a primeira página do feed para a landing. Cidades e contagem por
// categoria só aparecem quando a página trouxe todos os itens; com mais de uma
// página o número seria parcial, e a landing não mostra número que não seja real.
export function resumirDoacoes(feed: Paginado<ItemFeed>, categorias: CategoriaFeed[]): ResumoLanding {
  const completo = !feed.hasNextPage;
  const destaque = feed.docs.find(item => item.fotos?.length > 0) ?? feed.docs[0] ?? null;
  const cidades = new Set(feed.docs.map(item => `${item.cidade.trim().toLowerCase()}/${item.uf}`));
  const porCategoria = new Map<string, number>();
  for (const item of feed.docs) {
    if (item.categoria_id) porCategoria.set(item.categoria_id._id, (porCategoria.get(item.categoria_id._id) ?? 0) + 1);
  }

  return {
    destaque,
    vitrine: montarVitrine(feed.docs, destaque),
    numeros: { doacoes: feed.totalDocs, cidades: completo ? cidades.size : null },
    categorias: categorias
      .map(categoria => ({ ...categoria, total: completo ? porCategoria.get(categoria._id) ?? 0 : null }))
      .sort((a, b) => (b.total ?? 0) - (a.total ?? 0) || a.nome.localeCompare(b.nome, "pt-BR")),
  };
}
