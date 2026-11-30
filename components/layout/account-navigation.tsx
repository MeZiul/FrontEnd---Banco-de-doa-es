import Link from "next/link";
import { cache } from "react";
import { getToken } from "@/lib/auth-server";
import { ErroApi, fetchApi } from "@/lib/api";
import UserDropdown from "@/components/layout/user-dropdown";
import type { Usuario } from "@/types/usuario";

// Links do cabeçalho: cinza em repouso; azul escuro com sublinhado ao passar o mouse.
export const LINK_CABECALHO = "text-slate-500 decoration-2 underline-offset-8 transition-colors hover:text-blue-800 hover:underline";

/**
 * Perfil de quem está logado, ou null (visitante). "indisponivel" quando a API falhou por outro motivo.
 * Com `cache`, cabeçalho e barra lateral fazem uma única chamada a /perfil por requisição.
 */
export const buscarUsuarioLogado = cache(async (): Promise<Usuario | null | "indisponivel"> => {
  const token = await getToken();
  if (!token) return null;
  try { return await fetchApi<Usuario>("perfil", { token, signal: AbortSignal.timeout(10000) }); }
  catch (erro) {
    return erro instanceof ErroApi && [401, 498].includes(erro.status) ? null : "indisponivel";
  }
});

export async function AccountNavigation() {
  const usuario = await buscarUsuarioLogado();
  if (usuario === "indisponivel") return <Link href="/perfil" className="text-blue-700 underline">Minha conta (temporariamente indisponível)</Link>;
  if (!usuario) return <><Link href="/login" className={LINK_CABECALHO}>Entrar</Link><Link href="/cadastro" className="rounded-lg bg-blue-700 px-4 py-2.5 text-white hover:bg-blue-800">Criar conta</Link></>;
  return <><Link href="/perfil/meus-anuncios" className={LINK_CABECALHO}>Meus anúncios</Link><Link href="/perfil/notificacoes" className={LINK_CABECALHO}>Notificações</Link><UserDropdown usuario={{ nome: usuario.nome, email: usuario.email, perfil: usuario.perfil }} /></>;
}
