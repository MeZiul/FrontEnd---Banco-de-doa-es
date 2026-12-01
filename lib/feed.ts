import { fetchApi } from "@/lib/api";
import { ID_DOACAO } from "@/lib/doacao-validation";
import { lerPagina } from "@/lib/paginacao";
import type { Paginado } from "@/types/api";
import { CONDICOES, ORDENACOES, type CategoriaFeed, type FiltrosFeed, type ItemFeed } from "@/types/feed";

type Query = Record<string, string | string[] | undefined>;
export const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

export function lerFiltros(query: Query): FiltrosFeed {
  const value = (key: string) => (typeof query[key] === "string" ? query[key].trim() : "");
  const condicao = value("condicao_item");
  const ordenacao = value("ordenacao");
  const uf = value("uf").toUpperCase();
  return {
    busca: value("busca"),
    categoria_id: ID_DOACAO.test(value("categoria_id")) ? value("categoria_id") : "",
    cidade: value("cidade"), uf: UFS.includes(uf) ? uf : "",
    condicao_item: Object.hasOwn(CONDICOES, condicao) ? condicao as FiltrosFeed["condicao_item"] : "",
    ordenacao: Object.hasOwn(ORDENACOES, ordenacao) ? ordenacao as FiltrosFeed["ordenacao"] : "recentes",
    page: lerPagina(value("page")),
  };
}

export function listarFeed(filtros: FiltrosFeed) {
  const params = Object.fromEntries(Object.entries(filtros).filter(([, value]) => value !== ""));
  return fetchApi<Paginado<ItemFeed>>("itemdoacao", { params: { ...params, limit: 20 }, signal: AbortSignal.timeout(10000) });
}

// A landing resume as doações disponíveis; 100 cobre o volume atual em uma chamada.
export function listarDoacoesLanding() {
  return fetchApi<Paginado<ItemFeed>>("itemdoacao", { params: { ordenacao: "recentes", limit: 100 }, signal: AbortSignal.timeout(10000), revalidar: 30 });
}

export async function listarCategoriasFeed() {
  const categorias: CategoriaFeed[] = [];
  let page = 1;
  // Categorias usam "limite", itens usam "limit".
  const signal = AbortSignal.timeout(10000);
  while (true) {
    const resultado = await fetchApi<Paginado<CategoriaFeed>>("categorias", { params: { page, limite: 100 }, signal, revalidar: 300 });
    categorias.push(...resultado.docs);
    if (!resultado.hasNextPage) return categorias;
    page += 1;
  }
}

function parseOrigin(value?: string): URL | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed : null;
  } catch {
    return null;
  }
}

export function fotoFeed(item: Partial<Pick<ItemFeed, "fotos">>): string | undefined {
  const path = item.fotos?.[0]?.url;
  const apiBase = parseOrigin(process.env.NEXT_PUBLIC_API_URL);
  const imagesBase = parseOrigin(process.env.NEXT_PUBLIC_IMAGES_URL);
  if (!path || (!apiBase && !imagesBase)) return undefined;
  try {
    const foto = apiBase ? new URL(path, apiBase) : new URL(path);
    if (!["http:", "https:"].includes(foto.protocol)) return undefined;
    const fromApi = Boolean(apiBase && foto.origin === apiBase.origin && foto.pathname.startsWith("/uploads/itens/"));
    const fromBucket = Boolean(imagesBase && foto.origin === imagesBase.origin && foto.pathname.startsWith("/itens/"));
    return fromApi || fromBucket ? foto.href : undefined;
  } catch { return undefined; }
}
