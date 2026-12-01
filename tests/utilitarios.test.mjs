import assert from "node:assert/strict";
import test from "node:test";
import { modulosPuros } from "./modulos-puros.mjs";

const { lerPagina } = modulosPuros["@/lib/paginacao"];
const { statusDoErro } = modulosPuros["@/lib/erros"];

test("lerPagina aceita só inteiros positivos da URL e cai para 1 no resto", () => {
  assert.equal(lerPagina("3"), 3);
  for (const valor of [undefined, "", "0", "-2", "1.5", "abc", " 2", ["2"], "99999999999999999999"]) {
    assert.equal(lerPagina(valor), 1, String(valor));
  }
});

test("statusDoErro lê o status numérico e ignora o resto", () => {
  assert.equal(statusDoErro({ status: 404 }), 404);
  for (const erro of [null, undefined, "erro", { status: "404" }, new Error("x")]) {
    assert.equal(statusDoErro(erro), undefined);
  }
});
