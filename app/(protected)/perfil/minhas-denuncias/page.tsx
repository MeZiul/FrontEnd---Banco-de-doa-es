import { redirect, unstable_rethrow } from "next/navigation";
import { Flag } from "lucide-react";
import { fetchApiAutenticado, getUsuarioLogado } from "@/lib/auth-server";
import { MinhaDenunciaCard } from "@/components/perfil/minha-denuncia-card";
import { FeedRetry } from "@/components/feed/feed-retry";
import { PaginacaoLinks } from "@/components/shared/paginacao-links";
import type { Paginado } from "@/types/api";
import type { Denuncia } from "@/types/denuncia";

const ITENS_POR_PAGINA = 5;
const CAMINHO = "/perfil/minhas-denuncias";

type Props = {
    searchParams: Promise<{ page?: string }>;
};

function lerPagina(valor?: string) {
    return valor &&
        /^\d+$/.test(valor) &&
        Number.isSafeInteger(Number(valor)) &&
        Number(valor) > 0
        ? Number(valor)
        : 1;
}

function Cabecalho() {
    return (
        <div className="mb-6">
            <h1 data-test="titulo-minhas-denuncias" className="text-2xl font-bold text-slate-900">
                Minhas Denúncias
            </h1>

            <p className="mt-1 text-slate-500">
                Acompanhe suas denúncias e os resultados das análises realizadas pela administração.
            </p>
        </div>
    );
}

export default async function MinhasDenuncias({
    searchParams
}: Props) {
    const query = await searchParams;
    const page = lerPagina(query.page);
    let resultado: Paginado<Denuncia>;

    try {
        const usuario = await getUsuarioLogado();

        resultado = await fetchApiAutenticado<Paginado<Denuncia>>("denuncias", {
            params: {
                denunciante_id: usuario._id,
                page,
                limit: ITENS_POR_PAGINA
            },
            signal: AbortSignal.timeout(10000)
        });
    } catch (erro) {
        unstable_rethrow(erro);

        return (
            <div className="w-full">
                <Cabecalho />

                <section role="alert" data-test="erro-minhas-denuncias"
                    className="space-y-3 rounded-2xl border bg-white p-6"
                >
                    <p>Não foi possível carregar suas denúncias.</p>

                    <FeedRetry />
                </section>
            </div>
        );
    }

    const ultimaPagina = Math.max(1, resultado.totalPages);

    if (page > ultimaPagina) {
        redirect(`${CAMINHO}?page=${ultimaPagina}`);
    }

    const denuncias = resultado.docs;

    return (
        <div data-test="pagina-minhas-denuncias" className="w-full">
            <Cabecalho />

            {denuncias.length === 0 ? (
                <div data-test="minhas-denuncias-vazio"
                    className="flex flex-col items-center gap-3 rounded-2xl border border-gray-100 bg-white p-8 text-center text-gray-500 shadow-sm"
                >
                    <div className="rounded-full bg-slate-100 p-4">
                        <Flag className="h-8 w-8 text-slate-400" />
                    </div>

                    <h2 className="font-semibold text-slate-700">
                        Nenhuma denúncia encontrada
                    </h2>

                    <p className="text-sm">
                        {resultado.totalDocs === 0 ? "Você ainda não registrou nenhuma denúncia." : "Nenhuma denúncia nesta página."}
                    </p>
                </div>
            ) : (
                <div data-test="lista-minhas-denuncias" className="flex flex-col gap-4">
                    {denuncias.map((denuncia) => (
                        <MinhaDenunciaCard
                            key={denuncia._id}
                            denuncia={denuncia}
                        />
                    ))}
                </div>
            )}

            {/* Paginação */}
            {resultado.totalDocs > 0 && denuncias.length > 0 && (
                <div data-test="paginacao-minhas-denuncias"
                    className="mt-6 flex flex-col items-center gap-3 border-t border-gray-200 pt-4"
                >
                    <p className="text-sm text-gray-500">
                        Mostrando{" "}
                        {(resultado.page - 1) * resultado.limit + 1}
                        –
                        {(resultado.page - 1) * resultado.limit + denuncias.length}
                        {" de "}
                        {resultado.totalDocs}{" "}
                        {resultado.totalDocs === 1 ? "denúncia" : "denúncias"}
                    </p>

                    <PaginacaoLinks pagina={resultado.page} totalPaginas={resultado.totalPages} caminho={CAMINHO} rotulo="Paginação das denúncias" />
                </div>
            )}
        </div>
    );
}