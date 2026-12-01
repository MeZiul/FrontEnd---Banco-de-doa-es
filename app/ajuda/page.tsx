import type { Metadata } from "next";
import { PublicSiteShell } from "@/components/home/public-site-shell";
import { HelpCenter } from "@/components/help/help-center";
import { buscarUsuarioLogado } from "@/components/layout/account-navigation";

export const metadata: Metadata = { title: "Ajuda | Doaí", description: "Orientações para encontrar, anunciar e combinar uma doação com segurança." };

export default async function AjudaPage() {
  // Preenche o e-mail de retorno do relato para quem já está logado.
  const usuario = await buscarUsuarioLogado();
  const emailConta = usuario && usuario !== "indisponivel" ? usuario.email : undefined;
  return <PublicSiteShell permitirCadastroIncompleto><HelpCenter emailConta={emailConta} /></PublicSiteShell>;
}
