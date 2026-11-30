import { Calendar, Clock, CheckCircle2, XCircle, Flag, Package, User, ShieldCheck } from "lucide-react";
import { MOTIVOS_DENUNCIA, STATUS_DENUNCIA, type Denuncia, type StatusDenuncia } from "@/types/denuncia";
import { EditarDenunciaDialog } from "@/components/perfil/editar-denuncia-dialog";
import { RetirarDenunciaDialog } from "@/components/perfil/retirar-denuncia-dialog";

type Props = {
    denuncia: Denuncia;
};

const statusInfo: Record<StatusDenuncia, { className: string; Icon: typeof Clock; }> = {
    EM_ANALISE: {
        className: "bg-yellow-100 text-yellow-700",
        Icon: Clock
    },
    PROCEDENTE: {
        className: "bg-emerald-100 text-emerald-700",
        Icon: CheckCircle2
    },
    IMPROCEDENTE: {
        className: "bg-red-100 text-red-700",
        Icon: XCircle
    }
};

function formatarData(data?: string | null) {
    if (!data) return null;

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) return null;

    return valor.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function obterNomeAlvo(denuncia: Denuncia): string {
    if (denuncia.tipo_alvo === "ITEM") {
        const item = denuncia.alvo_item_id;

        if (item && typeof item === "object") {
            return item.titulo;
        }

        return "Item indisponível";
    }

    const usuario = denuncia.alvo_usuario_id;

    if (usuario && typeof usuario === "object") {
        return usuario.nome;
    }

    return "Usuário indisponível";
}

export function MinhaDenunciaCard({ denuncia }: Props) {
    const status = statusInfo[denuncia.status];
    const StatusIcon = status.Icon;
    const AlvoIcon = denuncia.tipo_alvo === "ITEM" ? Package : User;
    const emAnalise = denuncia.status === "EM_ANALISE";
    const nomeAlvo = obterNomeAlvo(denuncia);
    const dataDenuncia = formatarData(denuncia.data_denuncia);
    const dataAnalise = formatarData(denuncia.data_analise);

    return (
        <article data-test="card-minha-denuncia" data-denuncia-id={denuncia._id} data-status={denuncia.status}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
            {/* Cabeçalho */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-slate-100 p-3">
                        <Flag className="h-5 w-5 text-slate-600" />
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                            {denuncia.tipo_alvo === "ITEM" ? "Denúncia de item" : "Denúncia de usuário"}
                        </h3>

                        {dataDenuncia && (
                            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                                <Calendar className="h-4 w-4" />
                                Enviada em {dataDenuncia}
                            </p>
                        )}
                    </div>
                </div>

                {/* Status */}
                <span data-test="status-minha-denuncia"
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                >
                    <StatusIcon className="h-3.5 w-3.5" />

                    {STATUS_DENUNCIA[denuncia.status]}
                </span>
            </div>

            {/* Alvo da denúncia */}
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <AlvoIcon className="h-5 w-5 shrink-0 text-slate-500" />

                <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                        {denuncia.tipo_alvo === "ITEM" ? "Item denunciado" : "Usuário denunciado"}
                    </p>

                    <p data-test="alvo-minha-denuncia"
                        className="break-words text-sm font-medium text-slate-800"
                    >
                        {nomeAlvo}
                    </p>
                </div>
            </div>

            {/* Motivo */}
            <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-700">
                    Motivo da denúncia
                </p>

                <p data-test="motivo-minha-denuncia" className="text-sm text-slate-600">
                    {MOTIVOS_DENUNCIA[denuncia.motivo]}
                </p>
            </div>

            {/* Descrição */}
            <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-700">
                    Descrição
                </p>

                <p data-test="descricao-minha-denuncia" className="whitespace-pre-wrap break-words text-sm text-slate-600">
                    {denuncia.descricao || "Nenhuma descrição informada."}
                </p>
            </div>

            {/* Resultado da análise administrativa */}
            {!emAnalise && (
                <section data-test="resultado-minha-denuncia"
                    className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                        <ShieldCheck className="h-5 w-5 text-slate-600" />
                        Resultado da análise
                    </h4>

                    <p className="text-sm text-slate-600">
                        {denuncia.status === "PROCEDENTE" ? "A denúncia foi analisada e considerada procedente." : "A denúncia foi analisada e considerada improcedente."}
                    </p>

                    {denuncia.resposta_admin && (
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-slate-700">
                                Resposta da administração
                            </p>

                            <p data-test="resposta-admin-denuncia"
                                className="whitespace-pre-wrap break-words text-sm text-slate-600"
                            >
                                {denuncia.resposta_admin}
                            </p>
                        </div>
                    )}

                    {denuncia.acao_tomada && (
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-slate-700">
                                Medida adotada
                            </p>

                            <p data-test="acao-tomada-denuncia"
                                className="whitespace-pre-wrap break-words text-sm text-slate-600"
                            >
                                {denuncia.acao_tomada}
                            </p>
                        </div>
                    )}

                    {dataAnalise && (
                        <p className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Calendar className="h-4 w-4" />

                            Analisada em {dataAnalise}
                        </p>
                    )}
                </section>
            )}

            {/* Ações disponíveis enquanto estiver em análise */}
            {emAnalise && (
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    <EditarDenunciaDialog denuncia={denuncia} />

                    <RetirarDenunciaDialog denuncia={denuncia} />
                </div>
            )}
        </article>
    );
}