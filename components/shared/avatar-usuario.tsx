"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { iniciaisDoNome, urlFotoPerfil } from "@/lib/foto-perfil";

// Foto recortada em círculo; sem foto (ou se ela falhar) mostra as iniciais.
export function AvatarUsuario({ nome, foto, className }: { nome: string; foto?: string | null; className?: string }) {
  const src = urlFotoPerfil(foto);
  const [falhou, setFalhou] = useState<string>();
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 font-semibold text-white", className)}>
      {src && falhou !== src
        ? <Image src={src} alt="" fill unoptimized sizes="96px" referrerPolicy="no-referrer" className="object-cover" onError={() => setFalhou(src)} />
        : <span aria-hidden="true">{iniciaisDoNome(nome)}</span>}
    </span>
  );
}
