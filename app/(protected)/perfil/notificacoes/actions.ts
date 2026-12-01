"use server";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { fetchApiAutenticado } from "@/lib/auth-server";
import { ErroApi } from "@/lib/api";
import { ID_DOACAO } from "@/lib/doacao-validation";

export type EstadoNotificacao = { erro?: string; sucesso?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const mensagemErro = (erro: unknown, padrao: string) =>
  erro instanceof ErroApi && [400, 403, 404, 409, 429].includes(erro.status) ? erro.message : padrao;

// Abrir uma notificação a marca como lida; a navegação acontece no cliente.
export async function abrirNotificacao(id: string): Promise<void> {
  if (!UUID.test(id)) return;
  try {
    await fetchApiAutenticado(`notificacoes/${id}/ler`, { metodo: "PATCH", signal: AbortSignal.timeout(10000) });
    revalidatePath("/", "layout");
  } catch (erro) {
    unstable_rethrow(erro);
  }
}

export async function apagarNotificacoes(ids: string[]): Promise<EstadoNotificacao> {
  const validos = ids.filter((id) => UUID.test(id)).slice(0, 100);
  if (validos.length === 0) return { erro: "Selecione ao menos uma notificação." };
  try {
    await fetchApiAutenticado("notificacoes/apagar", { metodo: "POST", body: { ids: validos }, signal: AbortSignal.timeout(10000) });
  } catch (erro) {
    unstable_rethrow(erro);
    return { erro: mensagemErro(erro, "Não foi possível apagar as notificações. Tente novamente.") };
  }
  revalidatePath("/", "layout");
  return { sucesso: validos.length === 1 ? "Notificação apagada." : `${validos.length} notificações apagadas.` };
}

export async function limparNotificacoes(): Promise<EstadoNotificacao> {
  try {
    await fetchApiAutenticado("notificacoes", { metodo: "DELETE", signal: AbortSignal.timeout(10000) });
  } catch (erro) {
    unstable_rethrow(erro);
    return { erro: mensagemErro(erro, "Não foi possível limpar a caixa de entrada. Tente novamente.") };
  }
  revalidatePath("/", "layout");
  return { sucesso: "Caixa de entrada limpa." };
}
export async function marcarLidas(_estado: EstadoNotificacao, form: FormData): Promise<EstadoNotificacao> {
  const id = form.get("id");
  const todas = form.get("todas") === "true";
  if (!todas && (typeof id !== "string" || !ID_DOACAO.test(id))) return { erro: "Notificação inválida." };
  try {
    await fetchApiAutenticado(todas ? "notificacoes/ler-tudo" : `notificacoes/${id}/ler`, { metodo: todas ? "POST" : "PATCH", signal: AbortSignal.timeout(10000) });
  } catch (erro) {
    unstable_rethrow(erro);
    return { erro: erro instanceof ErroApi && [400, 403, 404, 409, 429].includes(erro.status) ? erro.message : "Não foi possível marcar as notificações. Tente novamente." };
  }
  revalidatePath("/", "layout");
  return { sucesso: todas ? "Notificações marcadas como lidas." : "Notificação marcada como lida." };
}
