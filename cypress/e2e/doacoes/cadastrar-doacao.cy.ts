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
        // Validar as restrições do título.
        cy.get('input[name="titulo"]')
            .hidratado()
            .should(($campo) => {
                const campo = $campo[0] as HTMLInputElement;

                expect(campo.required, "Título obrigatório")
                    .to.equal(true);

                expect(campo.minLength, "Tamanho mínimo do título")
                    .to.equal(3);

                expect(campo.maxLength, "Tamanho máximo do título")
                    .to.equal(100);
            });

        // Validar as restrições da descrição.
        cy.get('textarea[name="descricao"]')
            .should(($campo) => {
                const campo = $campo[0] as HTMLTextAreaElement;

                expect(campo.required, "Descrição obrigatória")
                    .to.equal(true);

                expect(campo.minLength, "Tamanho mínimo da descrição")
                    .to.equal(10);

                expect(campo.maxLength, "Tamanho máximo da descrição")
                    .to.equal(2000);
            });

        // Validar a obrigatoriedade da categoria.
        cy.get('select[name="categoria_id"]')
            .should(($campo) => {
                const campo = $campo[0] as HTMLSelectElement;

                expect(campo.required, "Categoria obrigatória")
                    .to.equal(true);
            });

        // Tentar publicar com todos os campos vazios.
        cy.contains("button", "Publicar doação")
            .should("be.enabled")
            .click();

        cy.get('input[name="titulo"]')
            .should(($campo) => {
                const campo = $campo[0] as HTMLInputElement;

                expect(campo.validity.valueMissing)
                    .to.equal(true);
            });

        // Preencher somente o título.
        cy.get('input[name="titulo"]')
            .type(`Doação QA ${unico()}`);

        // Tentar publicar sem descrição.
        cy.contains("button", "Publicar doação")
            .click();

        cy.get('textarea[name="descricao"]')
            .should(($campo) => {
                const campo = $campo[0] as HTMLTextAreaElement;

                expect(campo.validity.valueMissing)
                    .to.equal(true);
            });

        // Preencher a descrição.
        cy.get('textarea[name="descricao"]')
            .type("Descrição utilizada para validar campos obrigatórios.");

        // Tentar publicar sem categoria.
        cy.contains("button", "Publicar doação")
            .click();

        cy.get('select[name="categoria_id"]')
            .should(($campo) => {
                const campo = $campo[0] as HTMLSelectElement;

                expect(campo.validity.valueMissing)
                    .to.equal(true);
            });

        // Confirmar que o formulário permanece inválido.
        cy.get('input[name="titulo"]')
            .closest("form")
            .should(($form) => {
                const formulario = $form[0] as HTMLFormElement;

                expect(formulario.checkValidity())
                    .to.equal(false);
            });

        // Garantir que a publicação não foi concluída.
        cy.location("pathname")
            .should("eq", "/doacoes/nova");

        cy.contains(
            '[role="status"]',
            "Sua doação está disponível."
        ).should("not.exist");

        cy.contains("a", "Ver anúncio e conferir fotos")
            .should("not.exist");

        cy.contains("button", "Publicar doação")
            .should("be.visible")
            .and("be.enabled");
    });

});