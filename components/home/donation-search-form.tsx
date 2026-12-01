import Link from "next/link";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { UFS } from "@/lib/feed";
import { CONDICOES, ORDENACOES, type CategoriaFeed, type FiltrosFeed } from "@/types/feed";

const campo = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-950 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";

export function DonationSearchForm({ filtros, categorias, erroCategorias = false }: { filtros: FiltrosFeed; categorias: CategoriaFeed[]; erroCategorias?: boolean }) {
  const categoriaDesconhecida = filtros.categoria_id && !categorias.some(categoria => categoria._id === filtros.categoria_id);
  // Conta só os filtros que restringem o resultado (a ordenação não esconde nada).
  const ativos = [filtros.categoria_id, filtros.condicao_item, filtros.cidade, filtros.uf].filter(Boolean).length;
  return (
    <form action="/busca" method="get" aria-label="Filtros das doações" className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-sm font-semibold text-slate-800">
          O que você está procurando?
          <input className={campo} name="busca" defaultValue={filtros.busca} placeholder="Título ou descrição" type="search" />
        </label>
        <button type="submit" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">
          <Search className="size-4" aria-hidden="true" /> Buscar doações
        </button>
      </div>
      <details className="group/filtros mt-3 [&::details-content]:h-0 [&::details-content]:overflow-hidden [&::details-content]:transition-[height,content-visibility] [&::details-content]:duration-300 [&::details-content]:[transition-behavior:allow-discrete] open:[&::details-content]:h-auto [interpolate-size:allow-keywords] motion-reduce:[&::details-content]:transition-none">
        <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-sky-50 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 [&::-webkit-details-marker]:hidden">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filtros
          {ativos > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-blue-800 px-1.5 text-xs text-white" aria-label={`${ativos} ativos`}>{ativos}</span>}
          <ChevronDown className="size-4 transition-transform duration-200 group-open/filtros:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
        </summary>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-semibold text-slate-800">
          Categoria
          <select className={campo} name="categoria_id" defaultValue={filtros.categoria_id} aria-describedby={erroCategorias ? "busca-erro-categorias" : undefined}>
            <option value="">Todas as categorias</option>
            {categoriaDesconhecida && <option value={filtros.categoria_id}>Categoria selecionada</option>}
            {categorias.map(categoria => <option key={categoria._id} value={categoria._id}>{categoria.nome}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800">
          Condição
          <select className={campo} name="condicao_item" defaultValue={filtros.condicao_item}>
            <option value="">Todas as condições</option>
            {Object.entries(CONDICOES).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800">
          Ordenar por
          <select className={campo} name="ordenacao" defaultValue={filtros.ordenacao}>
            {Object.entries(ORDENACOES).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800">
          Cidade
          <input className={campo} name="cidade" defaultValue={filtros.cidade} placeholder="Digite uma cidade" />
        </label>
        <label className="text-sm font-semibold text-slate-800">
          Estado (UF)
          <select className={campo} name="uf" defaultValue={filtros.uf}>
            <option value="">Todos os estados</option>
            {UFS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
          </select>
        </label>
      </div>
      {erroCategorias && <p id="busca-erro-categorias" role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">Não foi possível carregar as categorias. Os demais filtros continuam disponíveis.</p>}
      <div className="mt-4 flex flex-wrap items-center gap-4 pb-1">
        <button type="submit" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-800 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">
          Aplicar filtros
        </button>
        <Link href="/busca" className="rounded text-sm font-semibold text-blue-800 underline underline-offset-4">Limpar filtros</Link>
      </div>
      </details>
    </form>
  );
}
