import { pessoaDoSeed, type PapelCypress } from "../../support/api";

describe("[QA] Validação dos usuários do seed Cypress", () => {
    const papeis: PapelCypress[] = [
        "denunciante",
        "denunciado",
        "doador",
        "interessado"
    ];

    papeis.forEach((papel) => {
        it(`deve autenticar o usuário ${papel}`, () => {
            pessoaDoSeed(papel).then((pessoa) => {
                expect(pessoa.id).to.be.a("string").and.not.be.empty;
                expect(pessoa.nome).to.contain("QA Cypress");
                expect(pessoa.email).to.equal(`${papel}@example.test`);
                expect(pessoa.token).to.be.a("string").and.not.be.empty;
            });
        });
    });

    it("deve acessar minhas denúncias com o usuário do seed", () => {
        pessoaDoSeed("denunciante").then((pessoa) => {
            cy.usarSessao(pessoa.token);

            cy.visit("/perfil/minhas-denuncias");

            cy.location("pathname")
                .should("eq", "/perfil/minhas-denuncias");

            cy.get('[data-test="titulo-minhas-denuncias"]')
                .should("be.visible");

            cy.get('[data-test="erro-minhas-denuncias"]')
                .should("not.exist");
        });
    });
});