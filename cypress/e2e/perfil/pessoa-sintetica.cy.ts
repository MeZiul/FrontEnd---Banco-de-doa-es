import { api, tokenAdmin, pessoaDoSeed, type PapelCypress, criarPessoa } from "../../support/api";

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

            cy.getCookie("doai_token", { log: false })
                .should("exist")
                .then((cookie) => {
                    expect(cookie?.value === pessoa.token).to.equal(true);
                });

            cy.visit("/perfil/minhas-denuncias");

            cy.get('[data-test="titulo-minhas-denuncias"]', {
                timeout: 15000
            }).should("be.visible");

            cy.location("pathname")
                .should("eq", "/perfil/minhas-denuncias");

            cy.get('[data-test="erro-minhas-denuncias"]')
                .should("not.exist");
        });
    });

    it("deve autenticar o administrador do seed Cypress", () => {
        tokenAdmin().then((token) => {
            expect(token).to.be.a("string").and.not.be.empty;

            return api<{
                _id: string;
                nome: string;
                email: string;
                perfil: string;
                situacao: string;
                cadastro_completo: boolean;
            }>(token, "GET", "perfil").then((usuario) => {
                expect(usuario._id).to.be.a("string").and.not.be.empty;
                expect(usuario.nome).to.equal("Administrador QA Cypress");
                expect(usuario.email).to.equal("admin@example.test");
                expect(usuario.perfil).to.equal("ADMINISTRADOR");
                expect(usuario.situacao).to.equal("ATIVO");
                expect(usuario.cadastro_completo).to.equal(true);
            });
        });
    });

    it("deve cadastrar e autenticar um novo usuário", () => {
        criarPessoa("Cadastro QA").then((pessoa) => {
            expect(pessoa.id).to.be.a("string").and.not.be.empty;
            expect(pessoa.token).to.be.a("string").and.not.be.empty;
        });
    });
});