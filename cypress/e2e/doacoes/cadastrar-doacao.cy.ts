import { api, criarPessoa, unico, type Pessoa, type Anuncio } from "../../support/api";

describe("Suite Doações – ST-01 a ST-02", () => {
  let doador: Pessoa;

  function tentarPublicar() {
    cy.contains("button", "Publicar doação").should("be.enabled").click();
  }

  function verificarCampoVazio(seletor: string) {
    cy.get(seletor).should(($campo) => {
      const campo = $campo[0] as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      expect(campo.validity.valueMissing).to.equal(true);
    });
  }

  beforeEach(() => {
    criarPessoa("Doador").then((pessoa) => {
      doador = pessoa;
      cy.usarSessao(doador.token);
      cy.getCookie("doai_token", { log: false }).should("exist");
    });

    cy.visit("/doacoes/nova");
    cy.location("pathname", { timeout: 15000 }).should("eq", "/doacoes/nova");
    cy.contains("h1", "Anunciar uma doação", { timeout: 15000 }).should("be.visible");
  });

  it("ST-01 – Cadastrar nova doação", () => {
    const titulo = `Doação QA ${unico()}`;
    const descricao = "Doação cadastrada pelo teste automatizado Cypress.";

    cy.get('input[name="titulo"]').hidratado().type(titulo);
    cy.get('textarea[name="descricao"]').type(descricao);

    cy.get('select[name="categoria_id"]')
      .find("option:not([disabled])")
      .first()
      .then(($opcao) => {
        cy.get('select[name="categoria_id"]').select(String($opcao.val()));
      });

    cy.get('select[name="condicao_item"]').select("USADO_BOM");
    cy.get('select[name="uf"]').should("not.have.value", "");
    cy.get('input[name="cidade"]').should("not.have.value", "");

    cy.get('input[name="bairro"]').type("Centro");
    cy.get('textarea[name="condicoes_doacao"]').type("Combinar a retirada com o doador.");
    cy.get('input[type="file"]').selectFile("cypress/fixtures/doacoes/imagem-doacao.png", { force: true });

    cy.intercept("POST", "**/api/doacoes/*/fotos").as("enviarFoto");
    tentarPublicar();

    cy.wait("@enviarFoto", { timeout: 40000 }).then(({ response }) => {
      expect(response, "Resposta do upload").not.to.equal(undefined);
      expect(response, "Resposta do upload").not.to.equal(null);

      const status = response!.statusCode;
      const body = response!.body;
      cy.log(`Status do upload: ${status}`);
      cy.log(`Resposta: ${JSON.stringify(body)}`);
      expect(status, `Resposta da API: ${JSON.stringify(body)}`).to.be.within(200, 299);
    });

    cy.get('[role="status"]', { timeout: 40000 })
      .should("contain", "Sua doação está disponível.");

    cy.contains("a", "Ver anúncio e conferir fotos").should("be.visible").click();

    cy.location("pathname", { timeout: 15000 })
      .should("match", /^\/doacoes\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i)
      .then((pathname) => {
        const id = pathname.split("/").pop()!;
        cy.wrap(id).as("doacaoId");
      });

    cy.contains("h1", titulo).should("be.visible");
    cy.contains(descricao).should("be.visible");

    cy.visit("/perfil/meus-anuncios");
    cy.contains(titulo, { timeout: 15000 }).should("be.visible");

    cy.get<string>("@doacaoId").then((id) => {
      api<Anuncio & { fotos: { url: string }[] }>(doador.token, "GET", `itemdoacao/${id}`)
        .then((anuncio) => {
          expect(anuncio._id).to.equal(id);
          expect(anuncio.titulo).to.equal(titulo);
          expect(anuncio.status).to.equal("DISPONIVEL");
          expect(anuncio.fotos).to.have.length(1);
          expect(anuncio.fotos[0].url).to.be.a("string");
          expect(anuncio.fotos[0].url.length).to.be.greaterThan(0);
        });
    });

    cy.visit(`/busca?busca=${encodeURIComponent(titulo)}`);
    cy.contains(titulo, { timeout: 15000 }).should("be.visible");
  });

  it("ST-02 – Validar campos obrigatórios da nova doação", () => {
    cy.get('input[name="titulo"]')
      .hidratado()
      .should("have.attr", "required")
      .and("have.attr", "minlength", "3")
      .and("have.attr", "maxlength", "100");

    cy.get('textarea[name="descricao"]')
      .should("have.attr", "required")
      .and("have.attr", "minlength", "10")
      .and("have.attr", "maxlength", "2000");

    cy.get('select[name="categoria_id"]').should("have.attr", "required");

    tentarPublicar();
    verificarCampoVazio('input[name="titulo"]');

    cy.get('input[name="titulo"]').type(`Doação QA ${unico()}`);
    tentarPublicar();
    verificarCampoVazio('textarea[name="descricao"]');

    cy.get('textarea[name="descricao"]').type("Descrição utilizada para validar campos obrigatórios.");
    tentarPublicar();
    verificarCampoVazio('select[name="categoria_id"]');

    cy.get('input[name="titulo"]')
      .closest("form")
      .should(($form) => {
        const formulario = $form[0] as HTMLFormElement;
        expect(formulario.checkValidity()).to.equal(false);
      });

    cy.location("pathname").should("eq", "/doacoes/nova");
    cy.contains('[role="status"]', "Sua doação está disponível.").should("not.exist");
    cy.contains("a", "Ver anúncio e conferir fotos").should("not.exist");
    cy.contains("button", "Publicar doação").should("be.visible").and("be.enabled");
  });
});