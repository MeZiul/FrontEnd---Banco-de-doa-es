import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const fonte = readFileSync(new URL("../components/auth/turminha/fisica.ts", import.meta.url), "utf8");
const saida = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const modulo = { exports: {} };
new Function("module", "exports", saida)(modulo, modulo.exports);
const { passoMola, aproximar, sortear, escolherPorPeso, reacaoAoClique, olharPara } = modulo.exports;

test("mola amortecida converge para o alvo sem explodir com quadros longos", () => {
  const mola = { valor: 0, velocidade: 0 };
  for (let i = 0; i < 600; i++) passoMola(mola, 10, i % 7 === 0 ? 0.5 : 1 / 60, 120, 14);
  assert.ok(Math.abs(mola.valor - 10) < 0.05, `valor final ${mola.valor}`);
});

test("aproximar nunca ultrapassa o alvo", () => {
  let valor = 0;
  for (let i = 0; i < 50; i++) {
    valor = aproximar(valor, 1, 0.1, 8);
    assert.ok(valor <= 1);
  }
  assert.ok(valor > 0.99);
});

test("sortear respeita o intervalo, inclusive o do olhar parado (2,5 s a 4 s)", () => {
  for (const r of [0, 0.5, 0.999]) {
    const tempo = sortear(2500, 4000, () => r);
    assert.ok(tempo >= 2500 && tempo < 4000);
  }
});

test("escolherPorPeso segue os pesos", () => {
  const opcoes = [{ peso: 1, item: "a" }, { peso: 0, item: "nunca" }, { peso: 3, item: "b" }];
  assert.equal(escolherPorPeso(opcoes, () => 0.1), "a");
  assert.equal(escolherPorPeso(opcoes, () => 0.9), "b");
});

test("clique na lateral inclina para o lado oposto, no topo achata e na base pula", () => {
  const esquerda = reacaoAoClique(-0.9, 0);
  const direita = reacaoAoClique(0.9, 0);
  assert.equal(esquerda.zona, "lado");
  assert.ok(esquerda.impulsoInclinacao > 0 && direita.impulsoInclinacao < 0);

  const topo = reacaoAoClique(0, -0.9);
  assert.equal(topo.zona, "topo");
  assert.ok(topo.impulsoAchatar > 0 && topo.impulsoSalto === 0);

  const base = reacaoAoClique(0.1, 0.9);
  assert.equal(base.zona, "base");
  assert.ok(base.impulsoSalto > 0);

  assert.ok(Math.abs(reacaoAoClique(-0.9, -0.6).impulsoInclinacao) > Math.abs(reacaoAoClique(-0.9, 0.6).impulsoInclinacao),
    "tocar mais alto dá mais alavanca");
});

test("olharPara limita o alcance e centraliza sem alvo", () => {
  const longe = olharPara(1000, 0, 4);
  assert.ok(Math.abs(longe.x - 4) < 1e-9 && longe.y === 0);
  assert.deepEqual(olharPara(0, 0, 4), { x: 0, y: 0 });
  assert.ok(olharPara(30, 0, 4).x < 4, "perto do olho o movimento é menor");
});
