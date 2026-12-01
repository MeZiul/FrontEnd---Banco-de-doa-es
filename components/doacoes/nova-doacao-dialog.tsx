"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { NovaDoacaoForm } from "@/components/doacoes/nova-doacao-form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CategoriaFeed } from "@/types/feed";

export function NovaDoacaoDialog({ categorias, cidade, uf, className }: {
  categorias: CategoriaFeed[];
  cidade: string;
  uf: string;
  className?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const router = useRouter();

  function mudar(valor: boolean) {
    setAberto(valor);
    // Atualiza a lista para o anúncio recém-publicado aparecer.
    if (!valor) router.refresh();
  }

  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className={className}>
        <Plus aria-hidden="true" className="h-4 w-4" />
        Faça uma doação
      </button>
      <Dialog open={aberto} onOpenChange={mudar}>
        <DialogContent className="max-w-2xl lg:max-w-5xl">
          <DialogHeader className="border-b border-slate-100">
            <DialogTitle>Anunciar uma doação</DialogTitle>
            <DialogDescription>Descreva o item e combine a retirada com o interessado escolhido.</DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-5 [&>form]:border-0 [&>form]:p-0 [&>form]:shadow-none">
            {aberto && <NovaDoacaoForm categorias={categorias} cidade={cidade} uf={uf} />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
