import Link from "next/link";
import { notFound } from "next/navigation";
import { Home } from "lucide-react";
import { ID_DOACAO } from "@/lib/doacao-validation";
import { DetalheDoacao } from "@/components/doacoes/detalhe-doacao";
import { BotaoVoltar } from "@/components/shared/botao-voltar";

export default async function DetalhesDoacao({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_DOACAO.test(id)) notFound();
  return (
    <div className="w-full space-y-4">
      <nav aria-label="Navegação da doação" className="flex flex-wrap items-center gap-3">
        <BotaoVoltar />
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100">
          <Home className="h-4 w-4" aria-hidden="true" />
          Início
        </Link>
        <Link href="/doacoes/nova" className="ml-auto inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
          Anunciar doação
        </Link>
      </nav>
      <DetalheDoacao id={id} />
    </div>
  );
}
