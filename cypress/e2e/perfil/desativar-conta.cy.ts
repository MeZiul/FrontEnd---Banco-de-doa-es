import { API_LOCAL, criarContaSintetica } from "../../support/conta-sintetica";

describe("[F1] Desativar a própria conta", () => {
    let conta: ReturnType<typeof criarContaSintetica>;

    beforeEach(() => {
        conta = criarContaSintetica();

        // Cria uma conta exclusiva para cada teste
        cy.request({
            method: "POST",
            url: `${API_LOCAL}/usuario`,
            body: conta,
            log: false
        })
            .its("status")
            .should("eq", 201);

        cy.visit("/login");

        // Aguarda a hidratação do formulário pelo React
        cy.get('[data-test="credencialLogin"]').should(($campo) => {
            expect(Object.keys($campo[0]).some((chave) => chave.startsWith("__reactProps")),
            ).to.equal(true);
        });

        cy.get('[data-test="credencialLogin"]')
            .type(conta.email);

        cy.get('[data-test="senhaLogin"]')
            .type(conta.senha, { log: false });

        cy.get('[data-test="buttonEntrar"]').click();

        cy.getCookie("doai_token", { timeout: 15000 })
            .should("exist");

        cy.location("pathname", { timeout: 15000 })
            .should("eq", "/");

        cy.visit("/perfil/editar");

        // Aguarda a hidratação do componente de desativação
        cy.get('[data-test="botao-desativar-conta"]')
            .should(($botao) => {
                expect(Object.keys($botao[0]).some((chave) => chave.startsWith("__reactProps"))
                ).to.equal(true);
            });
    });

    it("deve exibir a seção e permitir cancelar a desativação da conta", () => {
        cy.contains("h1", "Editar perfil")
            .should("be.visible");

        cy.contains("h2", "Desativar conta")
            .should("be.visible");

        cy.get('[data-test="botao-desativar-conta"]')
            .should("be.visible")
            .and("not.be.disabled")
            .click();

        cy.get('[data-test="dialog-desativar-conta"]')
            .should("be.visible");

        cy.contains("Confirme que é você")
            .should("be.visible");

        cy.get('[data-test="botao-cancelar-desativacao"]')
            .click();

        cy.get('[data-test="dialog-desativar-conta"]')
            .should("not.exist");

        cy.location("pathname")
            .should("eq", "/perfil/editar");

        cy.getCookie("doai_token")
            .should("exist");

        cy.reload();

        cy.contains("h1", "Editar perfil")
            .should("be.visible");
    });

    it("deve exigir a senha e o código do e-mail antes de desativar", () => {
        cy.get('[data-test="botao-desativar-conta"]')
            .click();

        cy.get('[data-test="dialog-desativar-conta"]')
            .should("be.visible");

        // Sem senha não é possível pedir o código
        cy.get('[data-test="botao-enviar-codigo"]')
            .should("be.disabled");

        // Senha errada não envia código nem desativa
        cy.get('[data-test="campo-senha-desativacao"]')
            .type("senha-errada", { log: false });
        cy.get('[data-test="botao-enviar-codigo"]')
            .click();
        cy.get('[data-test="dialog-desativar-conta"] [role="alert"]', { timeout: 15000 })
            .should("contain.text", "Senha incorreta");

        // Senha certa leva à etapa do código (o código chega por e-mail)
        cy.get('[data-test="campo-senha-desativacao"]')
            .clear()
            .type(conta.senha, { log: false });
        cy.get('[data-test="botao-enviar-codigo"]')
            .click();
        cy.get('[data-test="campo-codigo-desativacao"]', { timeout: 15000 })
            .should("be.visible");
        cy.get('[data-test="botao-confirmar-desativacao"]')
            .should("be.disabled");

        cy.getCookie("doai_token")
            .should("exist");
    });
});