"use client";

import { useId, useRef, useState, useTransition } from "react";
import { Pencil, X } from "lucide-react";
import { atualizarDenuncia } from "@/app/(protected)/perfil/minhas-denuncias/actions";
import { MOTIVOS_DENUNCIA, type Denuncia, type MotivoDenuncia } from "@/types/denuncia";

type Props = {
    denuncia: Denuncia;
};

export function EditarDenunciaDialog({ denuncia }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const tituloId = useId();
    const [pendente, iniciarEdicao] = useTransition();
    const [motivo, setMotivo] = useState<MotivoDenuncia>(denuncia.motivo);
    const [descricao, setDescricao] = useState(denuncia.descricao ?? "");
    const [resultado, setResultado] = useState<{
        sucesso: boolean;
        mensagem: string;
    } | null>(null);
    const houveAlteracao = motivo !== denuncia.motivo || descricao.trim() !== (denuncia.descricao ?? "").trim();

    function abrirDialog() {
        setMotivo(denuncia.motivo);
        setDescricao(denuncia.descricao ?? "");
        setResultado(null);

        dialogRef.current?.showModal();
    }

    function fecharDialog() {
        if (pendente) return;

        dialogRef.current?.close();
    }

    function salvar(evento: React.FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (pendente || !houveAlteracao) return;

        setResultado(null);

        iniciarEdicao(async () => {
            const resposta = await atualizarDenuncia(denuncia._id, {
                motivo,
                descricao: descricao.trim() || null
            });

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
            <button type="button" onClick={abrirDialog} disabled={pendente} data-test="botao-editar-denuncia"
                className="inline-flex items-center gap-2 rounded-lg border border-blue-700 px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Pencil className="h-4 w-4" />
                Editar
            </button>

            {resultado?.sucesso && (
                <p role="status" className="text-sm text-emerald-700">
                    {resultado.mensagem}
                </p>
            )}

            <dialog ref={dialogRef} aria-labelledby={tituloId} aria-busy={pendente} onCancel={(evento) => {
                if (pendente) evento.preventDefault();
            }}
                data-test="dialog-editar-denuncia"
                className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl backdrop:bg-black/50"
            >
                {/* Cabeçalho */}
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h2 id={tituloId} className="text-xl font-semibold text-slate-900">
                            Editar denúncia
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Atualize as informações da denúncia enquanto ela estiver em análise.
                        </p>
                    </div>

                    <button type="button" onClick={fecharDialog} disabled={pendente} aria-label="Fechar formulário"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Formulário */}
                <form onSubmit={salvar} className="space-y-5">
                    <fieldset disabled={pendente} className="space-y-4">
                        <label className="block text-sm font-medium text-slate-800">
                            Motivo

                            <select name="motivo" value={motivo} onChange={(evento) =>
                                setMotivo(evento.target.value as MotivoDenuncia)
                            }
                                required data-test="select-motivo-denuncia"
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                {Object.entries(MOTIVOS_DENUNCIA).map(([valor, rotulo]) => (
                                    <option key={valor} value={valor}>
                                        {rotulo}
                                    </option>
                                )
                                )}
                            </select>
                        </label>

                        <label className="block text-sm font-medium text-slate-800">
                            Descrição (opcional)

                            <textarea name="descricao" value={descricao} onChange={(evento) =>
                                setDescricao(evento.target.value)
                            }
                                maxLength={2000} rows={5} placeholder="Descreva o motivo da denúncia..." data-test="textarea-descricao-denuncia"
                                className="mt-2 w-full resize-y rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <span className="mt-1 block text-right text-xs text-slate-500">
                                {descricao.length}/2000 caracteres
                            </span>
                        </label>
                    </fieldset>

                    {/* Mensagem de erro */}
                    {resultado && !resultado.sucesso && (
                        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {resultado.mensagem}
                        </p>
                    )}

                    {/* Ações */}
                    <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
                        <button type="button" onClick={fecharDialog} disabled={pendente}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancelar
                        </button>

                        <button type="submit" disabled={pendente || !houveAlteracao} data-test="botao-salvar-denuncia"
                            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {pendente ? "Salvando..." : "Salvar alterações"}
                        </button>
                    </div>
                </form>
            </dialog>
        </div>
    );
}