import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import { lerPagina } from "../lib/paginacao.ts";
import { STATUS_ITENS } from "../types/item-doacao.ts";

const source = readFileSync(new URL("../app/(protected)/perfil/meus-anuncios/page.tsx", import.meta.url), "utf8");
const script = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;

function ambiente(pagina) {
  const chamadas = [];
  const lista = Symbol("lista");
  const jsx = (type, props) => ({ type, props });
  const contexto = {
    exports: {},
    URLSearchParams,
    require(nome) {
      if (nome === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (nome === "next/navigation") return { redirect: (destino) => { throw new Error(destino); } };
      if (nome === "@/lib/paginacao") return { lerPagina };
      if (nome === "@/types/item-doacao") return { STATUS_ITENS };
      if (nome === "@/components/perfil/meus-anuncios-lista") return { MeusAnunciosLista: lista };
      if (nome === "@/lib/auth-server") return {
        getUsuarioLogado: async () => ({ _id: "doador", situacao: "ATIVO" }),
        fetchApiAutenticado: async (caminho) => { chamadas.push(caminho); return pagina; },
      };
      throw new Error(`Import inesperado: ${nome}`);
    },
  };
  vm.runInNewContext(script, contexto);
  return { render: (query) => contexto.exports.default({ searchParams: Promise.resolve(query) }), chamadas, lista };
}

test("consulta só a página e o status solicitados e entrega os metadados à lista", async () => {
  const pagina = { docs: [{ _id: "item" }], page: 2, limit: 6, totalPages: 3, totalDocs: 13 };
  const app = ambiente(pagina);
  const resultado = await app.render({ page: "2", status: "DOADO" });
  assert.deepEqual(app.chamadas, ["usuario/doador/itens?page=2&limit=6&status=DOADO"]);
  const listagem = resultado.props.children.find((elemento) => elemento.type === app.lista);
  assert.equal(listagem.props.pagina, pagina);
  assert.equal(listagem.props.status, "DOADO");
});

test("descarta status desconhecido e redireciona uma página vazia para a última", async () => {
  const app = ambiente({ docs: [], page: 4, totalPages: 2, limit: 6, totalDocs: 7 });
  await assert.rejects(app.render({ page: "4", status: "OUTRO" }), /meus-anuncios\?page=2$/);
  assert.deepEqual(app.chamadas, ["usuario/doador/itens?page=4&limit=6"]);
});
