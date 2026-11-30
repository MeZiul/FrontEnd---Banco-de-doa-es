"use client";
import { cn, plural } from "@/lib/utils";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package, Users, ListFilter } from "lucide-react";
import { PaginacaoLinks } from "@/components/shared/paginacao-links";
import { alterarAnuncio, carregarInteressados } from "@/app/(protected)/perfil/meus-anuncios/actions";
import type { InteresseAnuncio, MeuAnuncio, StatusItem } from "@/types/item-doacao";
import { ContatoWhatsApp } from "@/components/perfil/contato-whatsapp";
import { UfSelect } from "@/components/shared/uf-select";
import { CidadeSelect } from "@/components/shared/cidade-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const statusInfo: Record<StatusItem, { nome: string; classe: string }> = {
  DISPONIVEL: { nome: "Disponível", classe: "bg-blue-50 text-blue-700" },
  RESERVADO: { nome: "Reservado", classe: "bg-emerald-100 text-emerald-800" },
  AGUARDANDO_CONFIRMACAO: { nome: "Aguardando confirmação", classe: "bg-yellow-100 text-yellow-800" },
  DOADO: { nome: "Doado", classe: "bg-gray-100 text-gray-700" },
  CANCELADO: { nome: "Cancelado", classe: "bg-red-50 text-red-700" },
};
const statusCores: Record<StatusItem | "TODOS", string> = {
  TODOS: "bg-slate-400",
  DISPONIVEL: "bg-blue-500",
  RESERVADO: "bg-emerald-500",
  AGUARDANDO_CONFIRMACAO: "bg-yellow-500",
  DOADO: "bg-gray-500",
  CANCELADO: "bg-red-500"
};
const botao = "rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:opacity-50";
const botaoPrimario = cn(botao, "border-blue-600 bg-blue-600 text-white hover:bg-blue-700");
const campo = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm";
const areaTexto = cn(campo, "min-h-20 max-h-48 resize-y");

function urlFoto(url?: string) {
  if (!url) return null;
  try {
    const resultado = new URL(url, process.env.NEXT_PUBLIC_API_URL);
    return ["http:", "https:"].includes(resultado.protocol) ? resultado.href : null;
  } catch {
    return null;
  }
}

function FotoAnuncio({ item }: { item: MeuAnuncio }) {
  const [falhou, setFalhou] = useState(false);
  const foto = urlFoto([...item.fotos].sort((a, b) => a.ordem - b.ordem)[0]?.url);
  return <div className="flex h-48 items-center justify-center bg-slate-100">
    {foto && !falhou ? (
      // As imagens são hospedadas pela API e podem vir de origens configuradas em execução.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={foto} alt={item.titulo} className="h-full w-full object-cover" onError={() => setFalhou(true)} />
    ) : <div className="flex flex-col items-center gap-2 text-slate-500"><Package aria-hidden="true" /><span className="text-sm">Sem foto disponível</span></div>}
  </div>;
}

function CardAnuncio({ item, ativo }: { item: MeuAnuncio; ativo: boolean }) {
  const [modo, setModo] = useState<"editar" | "entregar" | "cancelar" | null>(null);
  const [localizacao, setLocalizacao] = useState({ uf: item.uf, cidade: item.cidade });
  const [interesses, setInteresses] = useState<InteresseAnuncio[] | null>(null);
  const [verInteresses, setVerInteresses] = useState(false);
  const [erroInteresses, setErroInteresses] = useState("");
  const [carregando, iniciarConsulta] = useTransition();
  const [resultado, enviar, pendente] = useActionState(async (anterior: { sucesso: boolean; mensagem: string }, dados: FormData) => {
    const resposta = await alterarAnuncio(anterior, dados);
    if (resposta.sucesso) {
      setModo(null);
      if (verInteresses) {
        const atualizados = await carregarInteressados(item._id);
        setInteresses(atualizados.interesses);
        setErroInteresses(atualizados.mensagem ?? "");
      }
    }
    return resposta;
  }, { sucesso: false, mensagem: "" });
  const info = statusInfo[item.status];

  function iniciarEdicao() {
    setLocalizacao({
      uf: item.uf,
      cidade: item.cidade
    });

    setModo("editar");
  }

  function mudarUf(uf: string) {
    setLocalizacao((atual) => ({
      ...atual,
      uf,
      cidade: atual.uf === uf ? atual.cidade : ""
    }));
  }

  function mudarCidade(cidade: string) {
    setLocalizacao((atual) => ({
      ...atual,
      cidade
    }));
  }

  function consultarInteresses() {
    setVerInteresses(true);
    setErroInteresses("");
    iniciarConsulta(async () => {
      const resposta = await carregarInteressados(item._id);
      setInteresses(resposta.interesses);
      setErroInteresses(resposta.mensagem ?? "");
    });
  }

  return <article aria-label={item.titulo} className="relative overflow-hidden rounded-[20px] border border-gray-100 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md has-[a[data-card-link]:focus-visible]:ring-2 has-[a[data-card-link]:focus-visible]:ring-blue-500">
    <FotoAnuncio item={item} />
    <div className="space-y-4 p-5">
      <h2 className="text-base font-semibold text-slate-900"><Link href={`/doacoes/${item._id}`} data-card-link className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{item.titulo}</Link></h2>
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${info.classe}`}>{info.nome}</span>
      <p className="flex items-center gap-2 text-sm text-slate-500"><Users className="h-4 w-4" aria-hidden="true" />{plural(item.total_interesses, "manifestação", "manifestações")} de interesse no total</p>
      <div className="relative z-10 space-y-4">
      <div className="flex flex-wrap gap-2">
        {ativo && <button className={botao} disabled={pendente || carregando} onClick={() => verInteresses ? setVerInteresses(false) : consultarInteresses()} aria-expanded={verInteresses} aria-controls={`interesses-${item._id}`}>{verInteresses ? "Ocultar interessados" : "Ver interessados"}</button>}
        {item.status === "DISPONIVEL" && (<button className={botao} disabled={pendente} onClick={iniciarEdicao}>Editar anúncio</button>)}
        {item.status === "RESERVADO" && <button className={botao} disabled={pendente} onClick={() => setModo("entregar")}>Confirmar entrega</button>}
        {!["DOADO", "CANCELADO"].includes(item.status) && <button className={`${botao} text-red-700`} disabled={pendente} onClick={() => setModo("cancelar")}>Cancelar doação</button>}
      </div>
      {item.status === "AGUARDANDO_CONFIRMACAO" && <p className="text-sm text-slate-600">A entrega foi confirmada. Aguarde o interessado confirmar o recebimento.</p>}
      {!ativo && <p className="text-sm text-slate-600">Sua conta precisa estar ativa para consultar e responder aos interessados.</p>}
      {resultado.mensagem && modo !== "editar" && <p role={resultado.sucesso ? "status" : "alert"} className={`text-sm ${resultado.sucesso ? "text-emerald-700" : "text-red-700"}`}>{resultado.mensagem}</p>}
      {(modo === "entregar" || modo === "cancelar") && <form action={enviar} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <input type="hidden" name="id" value={item._id} />
        <input type="hidden" name="acao" value={modo} />
        <h3 className="font-semibold">{modo === "entregar" ? "Confirmar entrega" : "Cancelar doação"}</h3>
        <fieldset disabled={pendente} className="space-y-3">
          {modo === "entregar" && <p className="text-sm">Confirme apenas depois de entregar o item ao interessado escolhido. Ele deverá confirmar o recebimento.</p>}
          {modo === "cancelar" && <><p className="text-sm">O anúncio será cancelado, inclusive se já houver uma reserva.</p><label className="block text-sm">Motivo do cancelamento<textarea name="motivo" required minLength={10} maxLength={2000} rows={3} className={areaTexto} /></label></>}
          <div className="flex flex-wrap gap-2"><button type="submit" className={botaoPrimario}>{pendente ? "Salvando…" : "Confirmar"}</button><button type="button" className={botao} onClick={() => setModo(null)}>Voltar</button></div>
        </fieldset>
      </form>}
      <Dialog open={modo === "editar"} onOpenChange={(aberto) => { if (!aberto && !pendente) setModo(null); }}>
        <DialogContent>
          <form action={enviar} className="flex min-h-0 flex-1 flex-col">
            <input type="hidden" name="id" value={item._id} />
            <input type="hidden" name="acao" value="editar" />
            <DialogHeader className="border-b border-slate-100">
              <DialogTitle>Editar anúncio</DialogTitle>
              <DialogDescription className="truncate">{item.titulo}</DialogDescription>
            </DialogHeader>
            <fieldset disabled={pendente} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <label className="block text-sm font-medium text-slate-800">Título<input name="titulo" defaultValue={item.titulo} required minLength={3} maxLength={100} className={campo} /></label>
              <label className="block text-sm font-medium text-slate-800">Descrição<textarea name="descricao" defaultValue={item.descricao} required minLength={10} maxLength={2000} rows={5} className={areaTexto} /></label>
              <label className="block text-sm font-medium text-slate-800">Condição<select name="condicao_item" defaultValue={item.condicao_item} className={campo}><option value="NOVO">Novo</option><option value="SEMINOVO">Seminovo</option><option value="USADO_BOM">Usado em bom estado</option><option value="USADO_REGULAR">Usado em estado regular</option></select></label>
              <div className="grid gap-4 sm:grid-cols-[7rem_1fr]">
                <div className="space-y-1">
                  <label htmlFor={`anuncio-uf-${item._id}`} className="block text-sm font-medium text-slate-800">Estado (UF)</label>
                  <UfSelect id={`anuncio-uf-${item._id}`} value={localizacao.uf} onValueChange={mudarUf} placeholder="UF" dataTest="editarAnuncioUf" />
                  <input type="hidden" name="uf" value={localizacao.uf} />
                </div>
                <div className="space-y-1">
                  <label htmlFor={`anuncio-cidade-${item._id}`} className="block text-sm font-medium text-slate-800">Cidade</label>
                  <CidadeSelect id={`anuncio-cidade-${item._id}`} uf={localizacao.uf} value={localizacao.cidade} onValueChange={mudarCidade} dataTest="editarAnuncioCidade" />
                  <input type="hidden" name="cidade" value={localizacao.cidade} />
                </div>
              </div>
              <label className="block text-sm font-medium text-slate-800">Bairro<input name="bairro" defaultValue={item.bairro ?? ""} maxLength={100} className={campo} /></label>
              <label className="block text-sm font-medium text-slate-800">Condições da doação<textarea name="condicoes_doacao" defaultValue={item.condicoes_doacao ?? ""} maxLength={500} rows={3} className={areaTexto} /></label>
            </fieldset>
            {!resultado.sucesso && resultado.mensagem && <p role="alert" className="px-5 pb-2 text-sm text-red-700">{resultado.mensagem}</p>}
            <DialogFooter className="border-t border-slate-100">
              <DialogClose type="button" className={botao} disabled={pendente}>Cancelar</DialogClose>
              <button type="submit" className={botaoPrimario} disabled={pendente}>{pendente ? "Salvando…" : "Salvar alterações"}</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {verInteresses && <section id={`interesses-${item._id}`} aria-label={`Interessados em ${item.titulo}`} className="space-y-3 border-t pt-4">
        <h3 className="font-semibold">Interessados</h3>
        {carregando && <p role="status" className="text-sm">Carregando interessados…</p>}
        {erroInteresses && <div><p role="alert" className="text-sm text-red-700">{erroInteresses}</p><button className={botao} disabled={carregando || pendente} onClick={consultarInteresses}>Tentar novamente</button></div>}
        {!carregando && !erroInteresses && interesses?.length === 0 && <p className="text-sm text-slate-500">Ninguém manifestou interesse neste anúncio.</p>}
        {!carregando && !erroInteresses && interesses?.map((interesse) => <div key={interesse._id} className="space-y-2 rounded-lg border p-3 text-sm">
          <p className="font-semibold">{interesse.usuario_interessado_id.nome}</p>
          <p className="text-slate-500">{interesse.usuario_interessado_id.cidade} / {interesse.usuario_interessado_id.uf}</p>
          {interesse.mensagem_interessado && <p className="break-words">{interesse.mensagem_interessado}</p>}
          <p>Status: {{ PENDENTE: "Pendente", ACEITO: "Aceito", RECUSADO: "Recusado", CANCELADO: "Cancelado", EXPIRADO: "Expirado" }[interesse.status]}</p>
          {ativo && item.status === "DISPONIVEL" && interesse.status === "PENDENTE" && <form action={enviar} className="flex flex-wrap gap-2">
            <p className="w-full text-slate-600">Ao aceitar, o item será reservado e os demais interesses pendentes serão recusados.</p>
            <input type="hidden" name="id" value={item._id} /><input type="hidden" name="interesseId" value={interesse._id} />
            <button name="acao" value="aceitar" disabled={pendente} className={botao}>Aceitar interessado</button><button name="acao" value="recusar" disabled={pendente} className={botao}>Recusar</button>
          </form>}
          {interesse.status === "ACEITO" && (
            <ContatoWhatsApp
              telefone={interesse.usuario_interessado_id.telefone}
              nome={interesse.usuario_interessado_id.nome}
            />
          )}
        </div>)}
      </section>}
      </div>
    </div>
  </article>;
}

const ANUNCIOS_POR_PAGINA = 6;
const CAMINHO = "/perfil/meus-anuncios";

// A API (GET /usuario/:id/itens) devolve todos os anúncios de uma vez, sem paginação.
// Por isso filtro e paginação são feitos aqui, com o estado na URL (?status=&page=).
export function MeusAnunciosLista({ anuncios, ativo, pagina, status }: {
  anuncios: MeuAnuncio[];
  ativo: boolean;
  pagina: number;
  status: string;
}) {
  const router = useRouter();
  const filtro: StatusItem | "TODOS" = Object.hasOwn(statusInfo, status) ? (status as StatusItem) : "TODOS";
  const filtrados = anuncios.filter((item) => filtro === "TODOS" || item.status === filtro);
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / ANUNCIOS_POR_PAGINA));
  // Página além do total (ex.: depois de filtrar) mostra a última.
  const paginaAtual = Math.min(pagina, totalPaginas);
  const inicio = (paginaAtual - 1) * ANUNCIOS_POR_PAGINA;
  const visiveis = filtrados.slice(inicio, inicio + ANUNCIOS_POR_PAGINA);

  // Trocar o filtro volta para a página 1.
  function mudarFiltro(valor: string) {
    router.push(valor === "TODOS" ? CAMINHO : `${CAMINHO}?${new URLSearchParams({ status: valor })}`);
  }

  if (!anuncios.length) return <p className="rounded-2xl border border-gray-100 bg-white p-6 text-slate-500">Você ainda não publicou nenhum anúncio.</p>;
  return <>
    <div className="mb-6 w-full max-w-xs space-y-2">
      <label htmlFor="filtro-status" className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <ListFilter className="size-4" aria-hidden="true" />
        Filtrar por status
      </label>

      <Select value={filtro} onValueChange={(valor) => { if (valor !== null) mudarFiltro(valor); }}>
        <SelectTrigger id="filtro-status" data-test="filtroStatusAnuncios"
          className="h-10 w-full rounded-xl border-slate-200 bg-white shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className={`size-2.5 shrink-0 rounded-full ${statusCores[filtro]}`} />

            <SelectValue>
              {filtro === "TODOS" ? "Todos os status" : statusInfo[filtro].nome}
            </SelectValue>
          </div>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="TODOS">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-slate-400" />
              Todos os status
            </div>
          </SelectItem>

          {Object.entries(statusInfo).map(([valor, info]) => (
            <SelectItem key={valor} value={valor}>
              <div className="flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${statusCores[valor as StatusItem]}`} />
                {info.nome}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
    {!visiveis.length && <p role="status" className="rounded-2xl border bg-white p-6 text-slate-500">Nenhum anúncio neste status.</p>}
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 xl:grid-cols-3">{visiveis.map((item) => <CardAnuncio key={item._id} item={item} ativo={ativo} />)}</div>
    {filtrados.length > 0 && (
      <div className="mt-6 flex flex-col items-center gap-3 border-t border-gray-200 pt-4">
        <p className="text-sm text-gray-500">
          Mostrando {inicio + 1}–{inicio + visiveis.length} de {filtrados.length} {filtrados.length === 1 ? "anúncio" : "anúncios"}
        </p>
        <PaginacaoLinks
          pagina={paginaAtual}
          totalPaginas={totalPaginas}
          caminho={CAMINHO}
          extras={filtro === "TODOS" ? {} : { status: filtro }}
          rotulo="Paginação dos anúncios"
        />
      </div>
    )}
  </>;
}
