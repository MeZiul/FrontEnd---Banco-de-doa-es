import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../lib/whatsapp.ts", import.meta.url), "utf8");
const saida = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const modulo = { exports: {} };
new Function("module", "exports", saida)(modulo, modulo.exports);
const { numeroWhatsApp, mensagemWhatsApp, linkWhatsApp } = modulo.exports;

test("número com DDD ganha o 55; inválido é recusado", () => {
  assert.equal(numeroWhatsApp("(69) 99999-0000"), "5569999990000");
  assert.equal(numeroWhatsApp("5569999990000"), "5569999990000");
  assert.equal(numeroWhatsApp("123"), null);
  assert.equal(numeroWhatsApp(null), null);
});

test("mensagem muda conforme quem inicia e cita o item", () => {
  const doador = mensagemWhatsApp("doador", "Maria Silva", "Cadeira de escritório");
  const interessado = mensagemWhatsApp("interessado", "João Souza", "Cadeira de escritório");
  assert.match(doador, /^Olá, Maria! Aceitei seu interesse no item "Cadeira de escritório"/);
  assert.match(interessado, /^Olá, João! Meu interesse no item "Cadeira de escritório"/);
  assert.notEqual(doador, interessado);
});

test("link codifica a mensagem na URL", () => {
  const link = linkWhatsApp("69999990000", "interessado", "Ana", "Livro & caderno");
  const url = new URL(link);
  assert.equal(url.origin + url.pathname, "https://wa.me/5569999990000");
  assert.match(url.searchParams.get("text"), /Livro & caderno/);
  assert.equal(linkWhatsApp("", "doador", "Ana", "x"), null);
});
