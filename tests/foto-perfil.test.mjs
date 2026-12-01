import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../lib/foto-perfil.ts", import.meta.url), "utf8");
const saida = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const modulo = { exports: {} };
new Function("module", "exports", "process", saida)(modulo, modulo.exports, { env: {} });
const { urlFotoPerfil, iniciaisDoNome } = modulo.exports;

test("foto relativa da API ganha a origem da API", () => {
  assert.equal(urlFotoPerfil("/uploads/perfil/ab.png", "https://doai.app.fslab.dev"), "https://doai.app.fslab.dev/uploads/perfil/ab.png");
});

test("URL absoluta http(s) é mantida; outros esquemas e vazios são recusados", () => {
  assert.equal(urlFotoPerfil("https://lh3.googleusercontent.com/a/x", "https://api"), "https://lh3.googleusercontent.com/a/x");
  assert.equal(urlFotoPerfil("blob:http://localhost/abc", "https://api"), "blob:http://localhost/abc");
  assert.equal(urlFotoPerfil("javascript:alert(1)", "https://api"), undefined);
  assert.equal(urlFotoPerfil("data:image/png;base64,AA", "https://api"), undefined);
  assert.equal(urlFotoPerfil(null, "https://api"), undefined);
  assert.equal(urlFotoPerfil("/uploads/perfil/ab.png", undefined), undefined);
});

test("iniciais usam o primeiro e o último nome", () => {
  assert.equal(iniciaisDoNome("Maria da Silva"), "MS");
  assert.equal(iniciaisDoNome("  ana "), "A");
  assert.equal(iniciaisDoNome(""), "U");
});
