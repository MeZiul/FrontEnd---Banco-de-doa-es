"use client";

import { useId, useRef, useState, useTransition } from "react";
import { Trash2, AlertTriangle, X } from "lucide-react";
import { retirarDenuncia } from "@/app/(protected)/perfil/minhas-denuncias/actions";
import type { Denuncia } from "@/types/denuncia";

type Props = {
    denuncia: Denuncia;
};

export function RetirarDenunciaDialog({ denuncia }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const tituloId = useId();
    const descricaoId = useId();
    const [pendente, iniciarRetirada] = useTransition();
    const [resultado, setResultado] = useState<{
        sucesso: boolean;
        mensagem: string;
    } | null>(null);

    function abrirDialog() {
        setResultado(null);
        dialogRef.current?.showModal();
    }

    function fecharDialog() {
        if (pendente) return;

        dialogRef.current?.close();
    }

    function confirmarRetirada() {
        if (pendente || resultado?.sucesso) return;

        setResultado(null);

        iniciarRetirada(async () => {
            const resposta = await retirarDenuncia(denuncia._id);

            setResultado(resposta);

            if (resposta.sucesso) {
                dialogRef.current?.close();
            }
        });
    }

    if (denuncia.status !== "EM_ANALISE") {
        return null;
    }

    return (
        <div className="space-y-2">
            <button type="button" onClick={abrirDialog} disabled={pendente || resultado?.sucesso} data-test="botao-retirar-denuncia"
                className="inline-flex items-center gap-2 rounded-lg border border-red-700 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Trash2 className="h-4 w-4" />
                Retirar
            </button>

            {resultado?.sucesso && (
                <p role="status" className="text-sm text-emerald-700">
                    {resultado.mensagem}
                </p>
            )}

            <dialog ref={dialogRef} aria-labelledby={tituloId} aria-describedby={descricaoId} aria-busy={pendente} onCancel={(evento) => {
                if (pendente) evento.preventDefault();
            }}
                data-test="dialog-retirar-denuncia" className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl backdrop:bg-black/50"
            >
                {/* Cabeçalho */}
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="rounded-full bg-red-100 p-3">
                            <AlertTriangle className="h-6 w-6 text-red-700" />
                        </div>

                        <div>
                            <h2 id={tituloId} className="text-xl font-semibold text-slate-900">
                                Retirar denúncia
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Confirmação de retirada
                            </p>
                        </div>
                    </div>

                    <button type="button" onClick={fecharDialog} disabled={pendente} aria-label="Fechar confirmação"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Mensagem de confirmação */}
                <div id={descricaoId} className="my-5 space-y-3 text-sm text-slate-600">
                    <p>
                        Tem certeza de que deseja retirar esta denúncia?
                    </p>

                    <p>
                        Ao confirmar, a denúncia será removida e deixará de ser analisada pela administração.
                    </p>

                    <p className="rounded-lg bg-red-50 p-3 font-medium text-red-700">
                        Esta ação não poderá ser desfeita.
                    </p>
                </div>

                {/* Mensagem de erro */}
                {resultado && !resultado.sucesso && (
                    <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        {resultado.mensagem}
                    </p>
                )}

                {/* Ações */}
                <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={fecharDialog} disabled={pendente} autoFocus data-test="botao-cancelar-retirada-denuncia"
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancelar
                    </button>

                    <button type="button" onClick={confirmarRetirada} disabled={pendente || resultado?.sucesso} data-test="botao-confirmar-retirada-denuncia"
                        className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Trash2 className="h-4 w-4" />

                        {pendente ? "Retirando..." : "Retirar denúncia"}
                    </button>
                </div>
            </dialog>
        </div>
    );
}