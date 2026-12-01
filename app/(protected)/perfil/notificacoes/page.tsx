import { unstable_rethrow } from "next/navigation";
import { fetchApiAutenticado } from "@/lib/auth-server";
import { FeedRetry } from "@/components/feed/feed-retry";
import { NotificacaoLida } from "@/components/perfil/notificacao-lida";
import { CaixaNotificacoes, type NotificacaoCaixa } from "@/components/perfil/caixa-notificacoes";
import { PaginacaoLinks } from "@/components/shared/paginacao-links";
import { lerPagina } from "@/lib/paginacao";
import type { Paginado } from "@/types/api";

export default async function Notificacoes({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const query = await searchParams;
  const page = lerPagina(query.page);
  let lista: Paginado<NotificacaoCaixa>;
  try {
    lista = await fetchApiAutenticado<Paginado<NotificacaoCaixa>>("notificacoes", {
      params: { page, limit: 20 },
      signal: AbortSignal.timeout(10000),
    });
  } catch (erro) {
    unstable_rethrow(erro);
    return (
      <section role="alert" className="rounded-2xl border bg-white p-6">
        <h1 className="text-2xl font-bold">Notificações indisponíveis</h1>
        <p className="mt-2">Não foi possível carregar suas notificações.</p>
        <FeedRetry />
      </section>
    );
  }
  const temNaoLidas = lista.docs.some((n) => !n.lida);
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notificações</h1>
          <p className="mt-1 text-sm text-slate-500">Toque em uma notificação para abrir o que ela se refere.</p>
        </div>
        {temNaoLidas && <NotificacaoLida />}
      </div>
      <CaixaNotificacoes notificacoes={lista.docs} total={lista.totalDocs} />
      <PaginacaoLinks
        pagina={page}
        totalPaginas={lista.totalPages}
        caminho="/perfil/notificacoes"
        rotulo="Paginação das notificações"
      />
    </section>
  );
}
