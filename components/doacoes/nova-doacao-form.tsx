"use client";
import { plural } from "@/lib/utils";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { criarDoacao } from "@/app/(protected)/doacoes/nova/actions";
import { validarFotos } from "@/lib/doacao-validation";
import { CONDICOES, type CategoriaFeed } from "@/types/feed";
import { UFS } from "@/lib/feed";
import { CidadeSelect } from "@/components/shared/cidade-select";
import { OrdenarFotos, type FotoLocal } from "@/components/doacoes/ordenar-fotos";
import { PreviaAnuncio, type RascunhoAnuncio } from "@/components/doacoes/previa-anuncio";

const MAX_FOTOS = 5;
type FotoEscolhida = FotoLocal & { arquivo: File };

const campo =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm focus-visible:outline-blue-600";
export function NovaDoacaoForm({
  categorias,
  cidade,
  uf,
}: {
  categorias: CategoriaFeed[];
  cidade: string;
  uf: string;
}) {
  const [itemId, setItemId] = useState<string>();
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [pendente, iniciar] = useTransition();
  const [enviadas, setEnviadas] = useState(0);
  const [fotosPendentes, setFotosPendentes] = useState<File[]>([]);
  const [local, setLocal] = useState({ uf, cidade });
  const [fotos, setFotos] = useState<FotoEscolhida[]>([]);
  const [rascunho, setRascunho] = useState({ titulo: "", descricao: "", categoria_id: "", condicao_item: "USADO_BOM", bairro: "", condicoes_doacao: "" });
  const seletor = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());

  // Libera as prévias (blob:) ao sair da tela.
  useEffect(() => {
    const abertas = urls.current;
    return () => abertas.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function escolherFotos(evento: React.ChangeEvent<HTMLInputElement>) {
    const novas = [...(evento.target.files ?? [])];
    evento.target.value = "";
    if (novas.length === 0) return;
    try {
      validarFotos([...fotos.map((f) => f.arquivo), ...novas], MAX_FOTOS);
    } catch (erro) {
      setMensagem((erro as Error).message);
      return;
    }
    setMensagem("");
    setFotos((atuais) => [...atuais, ...novas.map((arquivo) => {
      const url = URL.createObjectURL(arquivo);
      urls.current.add(url);
      return { id: crypto.randomUUID(), url, nome: arquivo.name, arquivo };
    })]);
  }

  function removerFoto(id: string) {
    setFotos((atuais) => atuais.filter((foto) => {
      if (foto.id !== id) return true;
      URL.revokeObjectURL(foto.url);
      urls.current.delete(foto.url);
      return false;
    }));
  }

  const previa: RascunhoAnuncio = {
    titulo: rascunho.titulo,
    descricao: rascunho.descricao,
    categoria: categorias.find((c) => c._id === rascunho.categoria_id)?.nome ?? "",
    condicao: rascunho.condicao_item,
    cidade: local.cidade,
    uf: local.uf,
    bairro: rascunho.bairro,
    condicoes: rascunho.condicoes_doacao,
  };

  function enviar(dados: FormData) {
    iniciar(async () => {
      setMensagem("");
      setSucesso(false);
      // As fotos seguem na ordem escolhida na grade: a primeira vira a capa.
      let fila = itemId ? fotosPendentes : fotos.map((foto) => foto.arquivo);
      try {
        validarFotos(fila, MAX_FOTOS - enviadas);
      } catch (erro) {
        setMensagem((erro as Error).message);
        return;
      }
      let id = itemId;
      if (!id) {
        // Files travel through the bounded upload endpoint, never through Server Actions.
        const campos = new FormData();
        for (const [nome, valor] of dados.entries())
          if (typeof valor === "string") campos.set(nome, valor);
        const resultado = await criarDoacao(campos);
        if (!resultado.sucesso || !resultado.itemId) {
          setMensagem(resultado.mensagem);
          return;
        }
        id = resultado.itemId;
        setItemId(id);
        setFotosPendentes(fila);
      }
      for (const foto of fila) {
        try {
          const multipart = new FormData();
          multipart.append("fotos", foto);
          const resposta = await fetch(`/api/doacoes/${id}/fotos`, {
            method: "POST",
            body: multipart,
            signal: AbortSignal.timeout(35000),
          });
          const json = await resposta.json();
          if (!resposta.ok) {
            setMensagem(`O anúncio foi salvo. ${json.mensagem}`);
            return;
          }
          setEnviadas((valor) => valor + 1);
          fila = fila.slice(1);
          setFotosPendentes(fila);
        } catch {
          setMensagem(
            "O anúncio foi salvo, mas o envio da foto não foi confirmado. Confira as fotos antes de reenviar.",
          );
          return;
        }
      }
      setSucesso(true);
      setMensagem(
        "Sua doação está disponível. Você pode acompanhar os interessados em Meus anúncios.",
      );
    });
  }

  return (
    <form
      action={enviar}
      onChange={(evento) => {
        const campo = evento.target as unknown as HTMLInputElement;
        if (campo.name in rascunho) setRascunho((atual) => ({ ...atual, [campo.name]: campo.value }));
      }}
      className="@container rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
      {!itemId && (
        <fieldset disabled={pendente} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium sm:col-span-2">
            Título
            <input
              name="titulo"
              required
              minLength={3}
              maxLength={100}
              className={campo}
            />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Descrição
            <textarea
              name="descricao"
              required
              minLength={10}
              maxLength={2000}
              rows={4}
              className={campo}
            />
          </label>
          <label className="text-sm font-medium">
            Categoria
            <select
              aria-label="Categoria"
              name="categoria_id"
              required
              defaultValue=""
              className={campo}
            >
              <option value="" disabled>
                Selecione uma categoria
              </option>
              {categorias.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Condição
            <select
              aria-label="Condição"
              name="condicao_item"
              required
              defaultValue="USADO_BOM"
              className={campo}
            >
              {Object.entries(CONDICOES).map(([id, nome]) => (
                <option value={id} key={id}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
          {/* A UF vem antes: a lista de cidades depende do estado escolhido. */}
          <label className="text-sm font-medium">
            UF
            <select
              aria-label="UF"
              name="uf"
              required
              value={local.uf}
              // Trocar de estado limpa a cidade (a lista de cidades muda junto).
              onChange={(evento) => setLocal({ uf: evento.target.value, cidade: evento.target.value === local.uf ? local.cidade : "" })}
              className={campo}
            >
              <option value="" disabled>
                Selecione
              </option>
              {UFS.map((valor) => (
                <option key={valor}>{valor}</option>
              ))}
            </select>
          </label>
          <div className="text-sm font-medium">
            <label htmlFor="doacao-cidade">Cidade</label>
            <div className="mt-1">
              <CidadeSelect
                id="doacao-cidade"
                uf={local.uf}
                value={local.cidade}
                onValueChange={(valor) => setLocal((atual) => ({ ...atual, cidade: valor }))}
              />
            </div>
            <input type="hidden" name="cidade" value={local.cidade} />
          </div>
          <label className="text-sm font-medium sm:col-span-2">
            Bairro (opcional)
            <input name="bairro" maxLength={100} className={campo} />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Condições da doação (opcional)
            <textarea
              name="condicoes_doacao"
              maxLength={500}
              rows={3}
              className={campo}
            />
          </label>
          <div className="text-sm font-medium sm:col-span-2">
            <p>Fotos (opcional)</p>
            <input
              ref={seletor}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={escolherFotos}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />
            <div className="mt-2">
              <OrdenarFotos
                fotos={fotos}
                maximo={MAX_FOTOS}
                desabilitado={pendente}
                onOrdenar={(ordem) => setFotos(ordem as FotoEscolhida[])}
                onRemover={removerFoto}
                onAdicionar={() => seletor.current?.click()}
              />
            </div>
            <span
              id="limites-fotos"
              className="mt-2 block font-normal text-slate-600"
            >
              Até 5 fotos, JPEG, PNG ou WebP, de até 4 MB e 4096 pixels por
              lado. As fotos são enviadas após salvar o anúncio.
            </span>
          </div>
        </fieldset>
      )}
      {mensagem && (
        <p
          role={sucesso ? "status" : "alert"}
          className={sucesso ? "text-emerald-700" : "text-red-700"}
        >
          {mensagem}
        </p>
      )}
      {!sucesso && (
        <button
          disabled={pendente || categorias.length === 0}
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pendente
            ? "Salvando doação e fotos…"
            : itemId
              ? "Tentar enviar fotos restantes"
              : "Publicar doação"}
        </button>
      )}
      {itemId && (
        <div className="flex flex-wrap gap-4 text-sm font-semibold text-blue-700">
          <Link href={`/doacoes/${itemId}`} className="underline">
            Ver anúncio e conferir fotos ({plural(enviadas, "enviada", "enviadas")})
          </Link>
          <Link href="/perfil/meus-anuncios" className="underline">
            Meus anúncios
          </Link>
        </div>
      )}
      </div>
      <aside className="hidden @3xl:block">
        <div className="sticky top-4">
          <PreviaAnuncio rascunho={previa} capa={fotos[0]?.url} miniaturas={fotos.map((foto) => foto.url)} />
        </div>
      </aside>
      </div>
    </form>
  );
}