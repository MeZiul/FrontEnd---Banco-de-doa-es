import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import type { ReactNode } from "react";
import { AccountNavigation, buscarUsuarioLogado, LINK_CABECALHO } from "@/components/layout/account-navigation";
import { AppSidebar, BOTAO_DOACAO } from "@/components/layout/app-sidebar";
import { NovaDoacaoDialog } from "@/components/doacoes/nova-doacao-dialog";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import type { CategoriaFeed } from "@/types/feed";

type PublicSiteShellProps = {
  children: ReactNode;
  exploreSidebar?: boolean;
  categorias?: CategoriaFeed[];
  // A landing desenha as próprias seções de ponta a ponta.
  larguraTotal?: boolean;
  // Termos, privacidade e ajuda ficam abertos para quem ainda está terminando o cadastro.
  permitirCadastroIncompleto?: boolean;
};

export async function PublicSiteShell({ children, exploreSidebar = false, categorias = [], larguraTotal = false, permitirCadastroIncompleto = false }: PublicSiteShellProps) {
  // buscarUsuarioLogado usa cache(): o cabeçalho reaproveita esta mesma consulta.
  const usuario = await buscarUsuarioLogado();
  if (!permitirCadastroIncompleto && usuario && usuario !== "indisponivel" && usuario.cadastro_completo !== true) {
    redirect("/cadastro?origem=google");
  }
  const localizacao = usuario && usuario !== "indisponivel" && usuario.cidade && usuario.uf
    ? `${usuario.cidade} - ${usuario.uf}`
    : undefined;
  const podeAnunciar = usuario && usuario !== "indisponivel" && usuario.situacao === "ATIVO" && usuario.cadastro_completo === true && usuario.cidade && usuario.uf && categorias.length > 0
    ? { cidade: usuario.cidade, uf: usuario.uf }
    : null;
  const shell = (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-blue-800 focus:shadow-lg">
        Ir para o conteúdo principal
      </a>
      <header className="sticky top-0 z-40 min-h-20 border-b border-slate-200 bg-white">
        <nav aria-label="Navegação principal"
          className="flex w-full flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8"
        >
          <div className="flex min-w-0 items-center gap-3">
            {exploreSidebar && <SidebarTrigger aria-label="Abrir ou fechar menu de exploração" title="Abrir ou fechar menu de exploração" />}
            <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-blue-800">
              <span className="grid size-10 place-items-center rounded-2xl bg-blue-800 text-white">
                <Heart className="size-5 fill-current" aria-hidden="true" />
              </span>
              Doaí
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold">
            <Link href="/busca" className={LINK_CABECALHO}>Explorar doações</Link>
            <Link href="/ajuda" className={LINK_CABECALHO}>Ajuda</Link>
            <AccountNavigation />
          </div>
        </nav>
      </header>
      {exploreSidebar ? (
        <div className="flex w-full flex-1">
          <AppSidebar
            categorias={categorias}
            localizacao={localizacao}
            botaoDoacao={podeAnunciar && <NovaDoacaoDialog categorias={categorias} cidade={podeAnunciar.cidade} uf={podeAnunciar.uf} className={BOTAO_DOACAO} />}
            className="md:top-20 md:bottom-0 md:h-[calc(100dvh-5rem)] md:z-30"
          />
          <main id="conteudo" className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
            {children}
          </main>
        </div>
      ) : (
        <main id="conteudo" className={larguraTotal ? "w-full flex-1" : "w-full flex-1 px-5 py-8 sm:py-10 md:px-8"}>
          {children}
        </main>
      )}
      {/* Com a barra lateral fixa da exploração aberta, o rodapé começa depois dela. */}
      <footer className={exploreSidebar
        ? "border-t border-slate-200 bg-white transition-[padding] duration-200 ease-linear md:group-has-[[data-slot=sidebar][data-state=expanded]]/sidebar-wrapper:pl-(--sidebar-width)"
        : "border-t border-slate-200 bg-white"}>
        <div className="flex flex-col gap-4 px-5 py-6 md:px-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>Doaí · Um novo caminho para o que ainda pode ser útil.</p>
          <nav aria-label="Informações e ajuda" className="flex flex-wrap gap-x-5 gap-y-2 font-medium">
            <Link href="/ajuda" className="text-blue-800 underline-offset-4 hover:underline">Ajuda</Link>
            <Link href="/termos" className="text-blue-800 underline-offset-4 hover:underline">Termos de Uso</Link>
            <Link href="/privacidade" className="text-blue-800 underline-offset-4 hover:underline">Privacidade</Link>
          </nav>
        </div>
      </footer>
    </div>
  );

  return exploreSidebar
    ? <SidebarProvider className="flex-col">{shell}</SidebarProvider>
    : shell;
}
