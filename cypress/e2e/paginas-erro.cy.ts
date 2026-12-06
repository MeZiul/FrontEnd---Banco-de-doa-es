describe('[B2] Páginas personalizadas de erro', () => {

    context('Página 404 - Not Found', () => {

        beforeEach(() => {
            cy.visit('/pagina-inexistente-e2e', {
                failOnStatusCode: false
            })
        })

        it('deve exibir a página 404 personalizada', () => {
            cy.contains('404')
                .should('be.visible')

            cy.contains('h1', 'Página não encontrada')
                .should('be.visible')

            cy.contains('A página que você está procurando não existe ou pode ter sido removida.'
            ).should('be.visible')
        })

        it('deve exibir o ícone da página 404', () => {
            cy.get('main svg.lucide-map-pin-off')
                .should('be.visible')
        })

        it('deve disponibilizar o link de retorno à página inicial', () => {
            cy.contains('a', 'Voltar para o início')
                .should('be.visible')
                .and('have.attr', 'href', '/')
        })

        it('deve retornar à página inicial ao clicar no link', () => {
            cy.contains('a', 'Voltar para o início')
                .click()

            cy.location('pathname')
                .should('eq', '/')
        })

        it('deve exibir corretamente a página em dispositivos móveis', () => {
            cy.viewport(375, 667)

            cy.contains('h1', 'Página não encontrada')
                .should('be.visible')

            cy.contains('a', 'Voltar para o início')
                .should('be.visible')

            cy.document().then((document) => {
                expect(document.documentElement.scrollWidth)
                    .to.be.lte(document.documentElement.clientWidth)
            })
        })

        it('deve retornar o status HTTP 404', () => {
            cy.request({
                url: '/pagina-inexistente-e2e',
                failOnStatusCode: false
            }).then((response) => {
                expect(response.status).to.eq(404)
            })
        })

    })

    context('Página de erro - Error Boundary', () => {

        beforeEach(() => {
            cy.on('uncaught:exception', (err) => {
                if (err.message.includes('Erro intencional E2E')) {
                    return false
                }
            })

            cy.visit('/teste-erro')

            cy.contains('h1', 'Página de teste de erro')
                .should('be.visible')

            cy.get('[data-test="botao-provocar-erro"]')
                .should('be.visible')
                .and('be.enabled')
                .click()

            cy.contains('h1', 'Algo deu errado', {
                timeout: 10000
            }).should('be.visible')
        })

        it('deve exibir a página personalizada de erro', () => {
            cy.contains('Não foi possível carregar esta página.'
            ).should('be.visible')
        })

        it('deve exibir o ícone de alerta', () => {
            cy.get('main svg.lucide-triangle-alert')
                .should('be.visible')
        })

        it('deve disponibilizar o botão de recuperação', () => {
            cy.contains('button', 'Tentar novamente')
                .should('be.visible')
                .and('be.enabled')
        })

        it('deve recuperar a página ao tentar novamente', () => {
            cy.contains('button', 'Tentar novamente')
                .click()

            cy.contains('h1', 'Página de teste de erro')
                .should('be.visible')

            cy.get('[data-test="botao-provocar-erro"]')
                .should('be.visible')

            cy.contains('h1', 'Algo deu errado')
                .should('not.exist')
        })

        it('deve retornar à página inicial', () => {
            cy.contains('a', 'Voltar para o início')
                .should('be.visible')
                .click()

            cy.location('pathname')
                .should('eq', '/')
        })

    })

    context('Página de erro global - Global Error', () => {

        beforeEach(() => {
            cy.on('uncaught:exception', (err) => {
                if (err.message.includes('Erro global intencional E2E')) {
                    return false
                }
            })

            cy.visit('/teste-erro')

            cy.get('[data-test="simulador-erro-global"]')
                .should('have.attr', 'data-ready', 'true')

            cy.window().then((win) => {
                win.dispatchEvent(new win.Event('e2e:erro-global'))
            })

            cy.contains('h1', 'Ocorreu um erro inesperado', {
                timeout: 10000
            }).should('be.visible')
        })

        it('deve exibir a página personalizada de erro global', () => {
            cy.contains('Não foi possível carregar o Doaí neste momento.'
            ).should('be.visible')

            cy.get('main svg.lucide-shield-alert')
                .should('be.visible')
        })

        it('deve disponibilizar o botão de recuperação', () => {
            cy.contains('button', 'Tentar novamente')
                .should('be.visible')
                .and('be.enabled')
        })

        it('deve recuperar a aplicação ao tentar novamente', () => {
            cy.contains('button', 'Tentar novamente')
                .click()

            cy.contains('h1', 'Página de teste de erro')
                .should('be.visible')

            cy.contains('h1', 'Ocorreu um erro inesperado')
                .should('not.exist')
        })

        it('deve retornar à página inicial', () => {
            cy.contains('a', 'Voltar para o início')
                .should('be.visible')
                .and('have.attr', 'href', '/')
                .click()

            cy.location('pathname')
                .should('eq', '/')

            cy.contains('h1', 'Ocorreu um erro inesperado')
                .should('not.exist')
        })

    })

})