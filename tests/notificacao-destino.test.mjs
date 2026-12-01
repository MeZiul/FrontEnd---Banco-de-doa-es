import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../lib/notificacao-destino.ts", import.meta.url), "utf8");
const saida = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const modulo = { exports: {} };
new Function("module", "exports", saida)(modulo, modulo.exports);
const { destinoNotificacao } = modulo.exports;

test("interesses levam a anúncios (doador) ou solicitações (interessado)", () => {
  assert.equal(destinoNotificacao({ tipo: "INTERESSE_RECEBIDO" }), "/perfil/meus-anuncios");
  assert.equal(destinoNotificacao({ tipo: "INTERESSE_CANCELADO" }), "/perfil/meus-anuncios");
  assert.equal(destinoNotificacao({ tipo: "INTERESSE_ACEITO" }), "/perfil/minhas-solicitacoes");
  assert.equal(destinoNotificacao({ tipo: "INTERESSE_RECUSADO" }), "/perfil/minhas-solicitacoes");
});

test("avaliação e item cancelado apontam para a área certa", () => {
  assert.equal(destinoNotificacao({ tipo: "AVALIACAO_RECEBIDA" }), "/perfil/minhas-avaliacoes");
  assert.equal(destinoNotificacao({ tipo: "ITEM_CANCELADO", titulo: "Anúncio cancelado pela moderação" }), "/perfil/meus-anuncios");
  assert.equal(destinoNotificacao({ tipo: "ITEM_CANCELADO", titulo: "Item cancelado" }), "/perfil/minhas-solicitacoes");
});

test("sem origem navegável não gera link", () => {
  for (const tipo of ["SISTEMA", "DENUNCIA_RESULTADO", "USUARIO_SUSPENSO", "USUARIO_REATIVADO", undefined]) {
    assert.equal(destinoNotificacao({ tipo }), null);
  }
});
