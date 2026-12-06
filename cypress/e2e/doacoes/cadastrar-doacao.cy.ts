import { api, criarPessoa, unico, type Pessoa, type Anuncio } from "../../support/api";

describe("Suite Doações – ST-01 a ST-02", () => {
    let doador: Pessoa;

    beforeEach(() => {
        criarPessoa("Doador").then((pessoa) => {
            doador = pessoa;

            cy.usarSessao(doador.token);

            cy.getCookie("doai_token", { log: false })
                .should("exist");
        });

        cy.visit("/doacoes/nova");

        cy.location("pathname", { timeout: 15000 })
            .should("eq", "/doacoes/nova");

        cy.contains("h1", "Anunciar uma doação", {
            timeout: 15000,
        }).should("be.visible");
    });

    it("ST-01 – Cadastrar nova doação", () => {
        const titulo = `Doação QA ${unico()}`;
        const descricao = "Doação cadastrada pelo teste automatizado Cypress.";

        // Preencher os dados da doação
        cy.get('input[name="titulo"]')
            .hidratado()
            .type(titulo);

        cy.get('textarea[name="descricao"]')
            .type(descricao);

        // Selecionar a primeira categoria disponível
        cy.get('select[name="categoria_id"]')
            .find("option:not([disabled])")
            .first()
            .then(($option) => {
                cy.get('select[name="categoria_id"]')
                    .select(String($option.val()));
            });

        cy.get('select[name="condicao_item"]')
            .select("USADO_BOM");

        // Validar a localização preenchida pelo perfil
        cy.get('select[name="uf"]')
            .should("not.have.value", "");

        cy.get('input[name="cidade"]')
            .should("not.have.value", "");

        // Preencher campos opcionais
        cy.get('input[name="bairro"]')
            .type("Centro");

        cy.get('textarea[name="condicoes_doacao"]')
            .type("Combinar a retirada com o doador.");

        // Anexar uma foto
        cy.get('input[type="file"]')
            .selectFile("cypress/fixtures/doacoes/imagem-doacao.png", { force: true });

        // Monitorar a requisição real de upload
        cy.intercept("POST", "**/api/doacoes/*/fotos")
            .as("enviarFoto");

        // Publicar a doação
        cy.contains("button", "Publicar doação")
            .should("be.enabled")
            .click();

        // Validar o upload e apresentar a resposta em caso de falha
        cy.wait("@enviarFoto", { timeout: 40000 })
            .then(({ response }) => {
                expect(response, "Resposta do upload").to.exist;

                const status = response!.statusCode;
                const body = response!.body;

                cy.log(`Status do upload: ${status}`);
                cy.log(`Resposta: ${JSON.stringify(body)}`);

                expect(status, `Resposta da API: ${JSON.stringify(body)}`
                ).to.be.within(200, 299);
            });

        // Validar a publicação
        cy.get('[role="status"]', { timeout: 40000 })
            .should("contain", "Sua doação está disponível.");

        // Acessar a página de detalhes da doação
        cy.contains("a", "Ver anúncio e conferir fotos")
            .should("be.visible")
            .click();

        // Aguardar a navegação para uma rota com UUID válido
        cy.location("pathname", { timeout: 15000 })
            .should("match", /^\/doacoes\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i)
            .then((pathname) => {
                const id = pathname.split("/").pop()!;

                cy.wrap(id).as("doacaoId");
                cy.log(`ID da doação: ${id}`);
            });

        cy.contains("h1", titulo)
            .should("be.visible");

        cy.contains(descricao)
            .should("be.visible");

        // Validar a presença em Meus anúncios
        cy.visit("/perfil/meus-anuncios");

        cy.contains(titulo, { timeout: 15000 })
            .should("be.visible");

        // Validar a persistência da doação na API
        cy.get<string>("@doacaoId").then((id) => {
            api<Anuncio & { fotos: { url: string }[] }>(doador.token, "GET", `itemdoacao/${id}`
            ).then((anuncio) => {
                expect(anuncio._id).to.equal(id);
                expect(anuncio.titulo).to.equal(titulo);
                expect(anuncio.status).to.equal("DISPONIVEL");
                expect(anuncio.fotos).to.have.length(1);
                expect(anuncio.fotos[0].url).to.be.a("string").and.not.be.empty;
            });
        });

        // Validar a presença da doação na busca públicas
        cy.visit(`/busca?busca=${encodeURIComponent(titulo)}`);

        cy.contains(titulo, { timeout: 15000 })
            .should("be.visible");
    });
});