import { api, criarPessoa, unico, type Anuncio, type Pessoa } from "../../support/api";
import { API_LOCAL } from "../../support/conta-sintetica";

type Categoria = { _id: string; nome: string; ativo?: boolean };
const FORM = 'form[aria-label="Filtros das doações"]';
const RESULTADOS = 'section[aria-labelledby="busca-resultados-titulo"]';

describe("Suite Busca de Doações – ST-10 a ST-14", () => {
  let doador: Pessoa;
  let categorias: Categoria[];
  let marca: string;
  let primeiro: Anuncio;
  let segundo: Anuncio;

  beforeEach(() => {
    marca = `QA ${unico()}`;
    criarPessoa("Doador Busca").then(pessoa => {
      doador = pessoa;
    });
    cy.request(`${API_LOCAL}/categorias?limite=100`).then(({ body }) => {
      categorias = (body.data.docs as Categoria[]).filter(c => c.ativo !== false);
      expect(categorias.length, "Categorias ativas no seed Cypress").to.be.at.least(2);
    });
  });

  function criarDoacao(titulo: string, categoria: Categoria, cidade = "Vilhena", uf = "RO") {
    return api<Anuncio>(doador.token, "POST", "itemdoacao", {
      titulo, descricao: "Doação criada para testar a busca Cypress.",
      categoria_id: categoria._id, condicao_item: "USADO_BOM", cidade, uf
    });
  }

  function abrirBusca() {
    cy.clearAllCookies();
    cy.visit("/busca");
    cy.get(FORM).should("be.visible");
    cy.get(RESULTADOS, { timeout: 15000 }).should("exist");
  }

  function buscar(termo: string) {
    cy.get(FORM).find('input[name="busca"]').clear().type(termo);
    cy.get(FORM).contains("button", "Buscar doações").click();
    cy.location("search", { timeout: 15000 }).should(search => {
      expect(new URLSearchParams(search).get("busca")).to.equal(termo);
    });
  }

  function abrirFiltros() {
    cy.get(FORM).find("details").then($details => {
      if (!$details.prop("open")) cy.wrap($details).find("summary").click();
    });
    cy.get(FORM).find('select[name="categoria_id"]').should("be.visible");
  }

  function aplicarFiltros() {
    cy.get(FORM).contains("button", "Aplicar filtros").click();
  }

  function verificarParametro(nome: string, valor: string) {
    cy.location("search", { timeout: 15000 }).should(search => {
      expect(new URLSearchParams(search).get(nome)).to.equal(valor);
    });
  }

  function verificarPresenca(titulo: string) {
    cy.get(RESULTADOS).contains("h3", titulo, { timeout: 15000 }).should("be.visible");
  }

  function verificarAusencia(titulo: string) {
    cy.get(RESULTADOS).contains("h3", titulo).should("not.exist");
  }

  function filtrarPorCategoria(categoria: Categoria) {
    abrirFiltros();
    cy.get(FORM).find('select[name="categoria_id"]').select(categoria._id);
    aplicarFiltros();
    verificarParametro("categoria_id", categoria._id);
  }

  it("ST-10 – Listar e buscar doações pelo título", () => {
    cy.then(() => criarDoacao(`${marca} Mesa`, categorias[0])).then(anuncio => { primeiro = anuncio; });
    cy.then(() => criarDoacao(`Cadeira QA ${unico()}`, categorias[0])).then(anuncio => { segundo = anuncio; });
    cy.then(() => {
      abrirBusca();
      verificarPresenca(primeiro.titulo);
      verificarPresenca(segundo.titulo);
      buscar(primeiro.titulo);
      verificarPresenca(primeiro.titulo);
      verificarAusencia(segundo.titulo);
      buscar(marca);
      verificarPresenca(primeiro.titulo);
      verificarAusencia(segundo.titulo);
    });
  });

  it("ST-11 – Filtrar doações por categoria", () => {
    cy.then(() => criarDoacao(`${marca} Roupa`, categorias[0])).then(anuncio => { primeiro = anuncio; });
    cy.then(() => criarDoacao(`${marca} Livro`, categorias[1])).then(anuncio => { segundo = anuncio; });
    cy.then(() => {
      abrirBusca();
      verificarPresenca(primeiro.titulo);
      verificarPresenca(segundo.titulo);
      filtrarPorCategoria(categorias[0]);
      verificarPresenca(primeiro.titulo);
      verificarAusencia(segundo.titulo);
    });
  });

  it("ST-12 – Filtrar doações por localização", () => {
    cy.then(() => criarDoacao(`${marca} Vilhena`, categorias[0], "Vilhena", "RO")).then(anuncio => { primeiro = anuncio; });
    cy.then(() => criarDoacao(`${marca} Cuiabá`, categorias[0], "Cuiabá", "MT")).then(anuncio => { segundo = anuncio; });
    cy.then(() => {
      abrirBusca();
      verificarPresenca(primeiro.titulo);
      verificarPresenca(segundo.titulo);
      abrirFiltros();
      cy.get(FORM).find('select[name="uf"]').hidratado().select("RO");
      aplicarFiltros();
      verificarParametro("uf", "RO");
      verificarPresenca(primeiro.titulo);
      verificarAusencia(segundo.titulo);
    });
  });

  it("ST-13 – Combinar busca e filtros", () => {
    let terceiro: Anuncio;
    cy.then(() => criarDoacao(`${marca} A`, categorias[0])).then(anuncio => { primeiro = anuncio; });
    cy.then(() => criarDoacao(`${marca} B`, categorias[1])).then(anuncio => { segundo = anuncio; });
    cy.then(() => criarDoacao(`Outro QA ${unico()}`, categorias[0])).then(anuncio => { terceiro = anuncio; });
    cy.then(() => {
      abrirBusca();
      buscar(marca);
      verificarPresenca(primeiro.titulo);
      verificarPresenca(segundo.titulo);
      verificarAusencia(terceiro.titulo);
      abrirFiltros();
      cy.get(FORM).find('select[name="categoria_id"]').select(categorias[0]._id);
      aplicarFiltros();
      verificarParametro("busca", marca);
      verificarParametro("categoria_id", categorias[0]._id);
      verificarPresenca(primeiro.titulo);
      verificarAusencia(segundo.titulo);
      verificarAusencia(terceiro.titulo);
    });
  });

  it("ST-14 – Buscar termo inexistente e limpar filtros", () => {
    cy.then(() => criarDoacao(`${marca} Disponível`, categorias[0])).then(anuncio => { primeiro = anuncio; });
    cy.then(() => {
      abrirBusca();
      buscar(`Inexistente ${unico()}`);
      cy.get(RESULTADOS).contains("Nenhuma doação encontrada").should("be.visible");
      verificarAusencia(primeiro.titulo);
      cy.contains("Não foi possível carregar os resultados").should("not.exist");
      filtrarPorCategoria(categorias[0]);
      cy.get(RESULTADOS).contains("Nenhuma doação encontrada").should("be.visible");
      abrirFiltros();
      cy.get(FORM).contains("a", "Limpar filtros").click();
      cy.location("search").should("eq", "");
      cy.get(FORM).find('input[name="busca"]').should("have.value", "");
      verificarPresenca(primeiro.titulo);
    });
  });
}); 