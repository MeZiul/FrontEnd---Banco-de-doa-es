"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AvatarUsuario } from "@/components/shared/avatar-usuario";
import { MAX_FOTO } from "@/lib/doacao-validation";

const TIPOS = ["image/jpeg", "image/png", "image/webp"];

export function FotoPerfilEditor({ nome, foto }: { nome: string; foto: string | null }) {
  const router = useRouter();
  const entrada = useRef<HTMLInputElement>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<{ texto: string; erro: boolean } | null>(null);
  const [pendente, iniciar] = useTransition();

  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa); }, [previa]);

  async function enviar(metodo: "POST" | "DELETE", corpo?: FormData) {
    const resposta = await fetch("/api/perfil/foto", { method: metodo, body: corpo });
    const json = await resposta.json().catch(() => ({}));
    setMensagem({ texto: json.mensagem ?? (resposta.ok ? "Pronto." : "Não foi possível alterar a foto."), erro: !resposta.ok });
    if (resposta.ok) router.refresh();
    return resposta.ok;
  }

  function escolher(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!arquivo) return;
    if (!TIPOS.includes(arquivo.type)) return setMensagem({ texto: "Use uma imagem JPEG, PNG ou WebP.", erro: true });
    if (arquivo.size > MAX_FOTO) return setMensagem({ texto: "A imagem deve ter até 4 MB.", erro: true });
    const url = URL.createObjectURL(arquivo);
    setPrevia(url);
    const dados = new FormData();
    dados.set("foto", arquivo);
    // Depois do envio (com sucesso ou não) a foto exibida volta a ser a do servidor.
    iniciar(async () => { await enviar("POST", dados); setPrevia(null); });
  }

  function remover() {
    iniciar(async () => { if (await enviar("DELETE")) setPrevia(null); });
  }

  return (
    <section aria-labelledby="foto-perfil-titulo" className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
      <div className="relative">
        <AvatarUsuario nome={nome} foto={previa ?? foto} className="size-24 text-2xl ring-4 ring-blue-50" />
        {pendente && <span className="absolute inset-0 animate-pulse rounded-full bg-white/50" aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <h2 id="foto-perfil-titulo" className="text-lg font-semibold text-slate-900">Foto de perfil</h2>
          <p className="text-sm text-slate-500">JPEG, PNG ou WebP de até 4 MB. Ela aparece no seu perfil e no menu da conta.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input ref={entrada} type="file" accept={TIPOS.join(",")} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={escolher} />
          <Button type="button" disabled={pendente} onClick={() => entrada.current?.click()} className="bg-[#2973ba] text-white hover:bg-[#1e5bb4]">
            <Camera className="size-4" aria-hidden="true" />
            {pendente ? "Salvando…" : foto || previa ? "Trocar foto" : "Adicionar foto"}
          </Button>
          {(foto || previa) && (
            <Button type="button" variant="outline" disabled={pendente} onClick={remover}>
              <Trash2 className="size-4" aria-hidden="true" />
              Remover
            </Button>
          )}
        </div>
        <p role={mensagem?.erro ? "alert" : "status"} className={mensagem?.erro ? "text-sm text-red-600" : "text-sm text-green-700"}>
          {mensagem?.texto}
        </p>
      </div>
    </section>
  );
}
