// Helpers sem dependências usados de verdade (não simulados) pelos carregadores dos testes.
import { readFileSync } from "node:fs";
import ts from "typescript";

function carregar(caminho) {
  const fonte = readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8");
  const saida = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const modulo = { exports: {} };
  new Function("module", "exports", saida)(modulo, modulo.exports);
  return modulo.exports;
}

export const modulosPuros = {
  "@/lib/erros": carregar("lib/erros.ts"),
  "@/lib/paginacao": carregar("lib/paginacao.ts"),
};
