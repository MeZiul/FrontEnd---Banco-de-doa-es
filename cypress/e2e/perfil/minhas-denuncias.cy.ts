import { api, pessoaDoSeed, criarDenuncia, type PessoaSeed } from "../../support/api";

describe("[F7] Minhas denúncias", () => {
    let denunciante: PessoaSeed;
    let denunciado: PessoaSeed;
    let denunciaId: string;

    function limparDenunciasPendentes(pessoa: PessoaSeed) {
        return api<{ docs: { _id: string; status: string; }[] }>(
            pessoa.token, "GET", "denuncias?status=EM_ANALISE&limit=100"
        ).then(({ docs }) => {
            docs.forEach((denuncia) => {
                api<null>(pessoa.token, "DELETE", `denuncias/${denuncia._id}`);
            });
        });
    }

    const caminho = "/perfil/minhas-denuncias";

    const card = () =>
        cy.get(`[data-test="card-minha-denuncia"][data-denuncia-id="${denunciaId}"]`);

    beforeEach(() => {
        pessoaDoSeed("denunciante")
            .then((pessoa) => {
                denunciante = pessoa;

                return pessoaDoSeed("denunciado");
            })
            .then((pessoa) => {
                denunciado = pessoa;

                return limparDenunciasPendentes(denunciante);
            })
            .then(() => {
                return criarDenuncia(denunciante, {
                    tipo_alvo: "USUARIO",
                    alvo_usuario_id: denunciado.id
                });
            })
            .then((denuncia) => {
                denunciaId = denuncia._id;

                cy.usarSessao(denunciante.token);
            });
    });

    it("[F7-001] deve acessar minhas denúncias pelo menu", () => {
        cy.visit("/perfil/minhas-solicitacoes");

        cy.get('a[href="/perfil/minhas-denuncias"]')
            .should("be.visible")
            .click();

        cy.location("pathname").should("eq", caminho);

        cy.get('[data-test="titulo-minhas-denuncias"]')
            .should("contain.text", "Minhas Denúncias");

        cy.get('a[href="/perfil/minhas-denuncias"]')
            .should("have.attr", "aria-current", "page");
    });

    it("[F7-002] deve listar somente as próprias denúncias", () => {
        pessoaDoSeed("interessado").then((outraPessoa) => {
            return limparDenunciasPendentes(outraPessoa)
                .then(() => {
                    return criarDenuncia(outraPessoa, {
                        tipo_alvo: "USUARIO",
                        alvo_usuario_id: denunciado.id
                    });
                })
                .then((outraDenuncia) => {
                    cy.usarSessao(denunciante.token);

                    cy.visit(caminho);

                    card().should("be.visible");

                    cy.get(`[data-test="card-minha-denuncia"][data-denuncia-id="${outraDenuncia._id}"]`
                    ).should("not.exist");

                    cy.get('[data-test="card-minha-denuncia"]')
                        .should("have.length", 1);
                });
        });
    });

    it("[F7-003] deve exibir denúncia em análise e suas ações", () => {
        cy.visit(caminho);

        card().within(() => {
            cy.get('[data-test="status-minha-denuncia"]')
                .should("contain.text", "Em análise");

            cy.get('[data-test="alvo-minha-denuncia"]')
                .should("contain.text", denunciado.nome);

            cy.get('[data-test="motivo-minha-denuncia"]')
                .should("contain.text", "Spam");

            cy.get('[data-test="botao-editar-denuncia"]')
                .should("be.visible");

            cy.get('[data-test="botao-retirar-denuncia"]')
                .should("be.visible");

            cy.get('[data-test="resultado-minha-denuncia"]')
                .should("not.exist");
        });
    });

    it("[F7-004] deve editar uma denúncia em análise", () => {
        const novaDescricao = "Descrição atualizada pelo teste E2E.";

        cy.visit(caminho);

        card()
            .find('[data-test="botao-editar-denuncia"]')
            .hidratado()
            .click();

        cy.get('[data-test="dialog-editar-denuncia"]')
            .should("be.visible")
            .within(() => {
                cy.get('[data-test="select-motivo-denuncia"]')
                    .select("OUTRO");

                cy.get('[data-test="textarea-descricao-denuncia"]')
                    .clear()
                    .type(novaDescricao);

                cy.get('[data-test="botao-salvar-denuncia"]')
                    .should("be.enabled")
                    .click();
            });

        card()
            .find('[data-test="descricao-minha-denuncia"]')
            .should("contain.text", novaDescricao);

        card()
            .find('[data-test="motivo-minha-denuncia"]')
            .should("contain.text", "Outro");

        api<{
            motivo: string;
            descricao: string;
        }>(
            denunciante.token,
            "GET",
            `denuncias/${denunciaId}`,
        ).then((denuncia) => {
            expect(denuncia.motivo).to.equal("OUTRO");
            expect(denuncia.descricao).to.equal(novaDescricao);
        });

        cy.reload();

        card()
            .find('[data-test="descricao-minha-denuncia"]')
            .should("contain.text", novaDescricao);
    });

    it("[F7-005] deve cancelar a edição sem alterar os dados", () => {
        cy.visit(caminho);

        card()
            .find('[data-test="botao-editar-denuncia"]')
            .hidratado()
            .click();

        cy.get('[data-test="dialog-editar-denuncia"]')
            .should("be.visible")
            .within(() => {
                cy.get('[data-test="select-motivo-denuncia"]')
                    .select("OUTRO");

                cy.get('[data-test="textarea-descricao-denuncia"]')
                    .clear()
                    .type("Alteração que não será salva.");

                cy.contains("button", /^Cancelar$/).click();
            });

        cy.get('[data-test="dialog-editar-denuncia"]')
            .should("not.be.visible");

        card()
            .find('[data-test="motivo-minha-denuncia"]')
            .should("contain.text", "Spam");

        api<{ motivo: string; descricao: string }>(
            denunciante.token,
            "GET",
            `denuncias/${denunciaId}`,
        ).then((denuncia) => {
            expect(denuncia.motivo).to.equal("SPAM");

            expect(denuncia.descricao).to.equal(
                "Denúncia criada pelo teste Cypress.",
            );
        });
    });

    it("[F7-006] deve retirar uma denúncia em análise", () => {
        cy.visit(caminho);

        card()
            .find('[data-test="botao-retirar-denuncia"]')
            .hidratado()
            .click();

        cy.get('[data-test="dialog-retirar-denuncia"]')
            .should("be.visible");

        cy.get('[data-test="botao-confirmar-retirada-denuncia"]')
            .click();

        card().should("not.exist");

        cy.get('[data-test="minhas-denuncias-vazio"]')
            .should("be.visible");

        api<{ totalDocs: number }>(
            denunciante.token,
            "GET",
            "denuncias",
        ).then((resultado) => {
            expect(resultado.totalDocs).to.equal(0);
        });

        cy.reload();

        card().should("not.exist");
    });

    it("[F7-007] deve cancelar a retirada da denúncia", () => {
        cy.visit(caminho);

        card()
            .find('[data-test="botao-retirar-denuncia"]')
            .hidratado()
            .click();

        cy.get('[data-test="dialog-retirar-denuncia"]')
            .should("be.visible");

        cy.get('[data-test="botao-cancelar-retirada-denuncia"]')
            .click();

        cy.get('[data-test="dialog-retirar-denuncia"]')
            .should("not.be.visible");

        card().should("be.visible");

        api<{ status: string }>(
            denunciante.token,
            "GET",
            `denuncias/${denunciaId}`,
        ).then((denuncia) => {
            expect(denuncia.status).to.equal("EM_ANALISE");
        });
    });
});