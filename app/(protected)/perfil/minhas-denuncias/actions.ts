"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { ErroApi } from "@/lib/api";
import { fetchApiAutenticado } from "@/lib/auth-server";
import { ID_DOACAO } from "@/lib/doacao-validation";
import { MOTIVOS_DENUNCIA, type MotivoDenuncia, type AtualizarDenuncia } from "@/types/denuncia";

type ResultadoDenuncia = {
    sucesso: boolean;
    mensagem: string;
};

const CAMINHO = "/perfil/minhas-denuncias";

class ErroFormulario extends Error { }

function validarId(id: string) {
    if (typeof id !== "string" || !ID_DOACAO.test(id)) {
        throw new ErroFormulario("Denúncia inválida.");
    }
}

function ehTimeout(erro: unknown) {
    return (typeof erro === "object" && erro !== null && "name" in erro && erro.name === "TimeoutError");
}

function tratarErro(erro: unknown, mensagemPadrao: string): ResultadoDenuncia {
    unstable_rethrow(erro);

    if (erro instanceof ErroApi || erro instanceof ErroFormulario) {
        return {
            sucesso: false,
            mensagem: erro.message
        };
    }

    if (ehTimeout(erro)) {
        return {
            sucesso: false,
            mensagem: "Não foi possível confirmar a operação. Atualize a página antes de tentar novamente."
        };
    }

    return {
        sucesso: false,
        mensagem: mensagemPadrao
    };
}

export async function atualizarDenuncia(denunciaId: string, dados: AtualizarDenuncia): Promise<ResultadoDenuncia> {
    try {
        validarId(denunciaId);

        if (!dados || typeof dados !== "object") {
            throw new ErroFormulario("Dados inválidos.");
        }

        const payload: AtualizarDenuncia = {};

        if (dados.motivo !== undefined) {
            if (typeof dados.motivo !== "string" || !Object.hasOwn(MOTIVOS_DENUNCIA, dados.motivo)) {
                throw new ErroFormulario("Selecione um motivo válido.");
            }

            payload.motivo = dados.motivo as MotivoDenuncia;
        }

        if (dados.descricao !== undefined) {
            if (dados.descricao !== null && typeof dados.descricao !== "string") {
                throw new ErroFormulario("Descrição inválida.");
            }

            payload.descricao = dados.descricao?.trim() || null;
        }

        if (Object.keys(payload).length === 0) {
            throw new ErroFormulario("Informe ao menos um campo para atualizar a denúncia.");
        }

        await fetchApiAutenticado(`denuncias/${encodeURIComponent(denunciaId)}`, {
            metodo: "PUT",
            body: payload,
            signal: AbortSignal.timeout(15000)
        }
        );

        revalidatePath(CAMINHO);

        return {
            sucesso: true,
            mensagem: "Denúncia atualizada com sucesso."
        };
    } catch (erro) {
        return tratarErro(erro, "Não foi possível atualizar a denúncia. Tente novamente.");
    }
}

export async function retirarDenuncia(denunciaId: string): Promise<ResultadoDenuncia> {
    try {
        validarId(denunciaId);

        await fetchApiAutenticado(`denuncias/${encodeURIComponent(denunciaId)}`, {
            metodo: "DELETE",
            signal: AbortSignal.timeout(15000)
        }
        );

        revalidatePath(CAMINHO);

        return {
            sucesso: true,
            mensagem: "Denúncia retirada com sucesso."
        };
    } catch (erro) {
        return tratarErro(erro, "Não foi possível retirar a denúncia. Tente novamente.");
    }
}