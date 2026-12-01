import { redirect } from "next/navigation";
import { fetchApiAutenticado, getUsuarioLogado } from "@/lib/auth-server";
import { lerPagina } from "@/lib/paginacao";
import { MeusAnunciosLista } from "@/components/perfil/meus-anuncios-lista";
import type { Paginado } from "@/types/api";
import { STATUS_ITENS, type MeuAnuncio } from "@/types/item-doacao";

export default async function MeusAnuncios({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; status?: string | string[] }>;
}) {
  const query = await searchParams;
  const usuario = await getUsuarioLogado();
  const status = STATUS_ITENS.find((valor) => valor === query.status);
  const params = new URLSearchParams({ page: String(lerPagina(query.page)), limit: "6" });
  if (status) params.set("status", status);
  const pagina = await fetchApiAutenticado<Paginado<MeuAnuncio>>(`usuario/${encodeURIComponent(usuario._id)}/itens?${params}`);
  if (pagina.page > pagina.totalPages) {
    params.set("page", String(pagina.totalPages));
    params.delete("limit");
    redirect(`/perfil/meus-anuncios?${params}`);
  }
  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Meus anúncios</h1>
        <p className="mt-1 text-slate-500">Acompanhe as doações que você publicou.</p>
      </div>
      <MeusAnunciosLista
        pagina={pagina}
        ativo={usuario.situacao === "ATIVO"}
        status={status}
      />
    </div>
  );
}
