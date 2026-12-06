# Testes E2E — Páginas de erro

## Objetivo

Validar o funcionamento das páginas personalizadas de tratamento de erros do Doaí, garantindo a apresentação adequada das mensagens, a recuperação da aplicação e a navegação para a página inicial.

**Tarefa:** B2 — Criar páginas personalizadas de erro.

**Framework de testes:** Cypress.

**Arquivo de testes:** `cypress/e2e/paginas-erro.cy.ts`.

## Cobertura dos testes

| Componente | Quantidade de testes |
|---|---:|
| Not Found | 6 |
| Error Boundary | 5 |
| Global Error | 4 |
| **Total** | **15** |

### Not Found

- Exibição da página personalizada 404.
- Exibição do ícone.
- Disponibilidade do link de retorno.
- Navegação para a página inicial.
- Responsividade em dispositivos móveis.
- Validação do status HTTP 404.

### Error Boundary

- Exibição da página personalizada de erro.
- Exibição do ícone de alerta.
- Disponibilidade do botão de recuperação.
- Recuperação após uma falha temporária.
- Retorno à página inicial.

### Global Error

- Exibição da página personalizada de erro global.
- Disponibilidade do botão de recuperação.
- Recuperação da aplicação após uma falha global.
- Retorno à página inicial.

## Pré-requisitos

- Node.js instalado.
- Dependências do frontend instaladas.
- Backend em execução na porta 7340, conforme o ambiente local.
- Porta 5174 disponível.

## Execução dos testes

### 1. Inicializar o backend

No diretório do backend, execute:

`docker compose up -d`

### 2. Inicializar o frontend de testes

No diretório do frontend, execute:

`npm run test:erros:setup`

Esse comando automatiza a geração do build, a cópia dos arquivos estáticos e a inicialização do servidor standalone.

O servidor estará disponível em `http://localhost:5174`.

### 3. Executar o Cypress

Após a inicialização do servidor, abra outro terminal no diretório do frontend e execute:

`npm run test:erros`

### 4. Encerrar os testes

Após a execução, interrompa o servidor standalone utilizando Ctrl+C.

## Ambiente de execução

Os testes utilizam o modo de produção local do Next.js, evitando interferências do painel de diagnóstico presente no ambiente de desenvolvimento.

| Variável | Valor |
|---|---|
| NODE_ENV | production |
| E2E_TEST | true |
| PORT | 5174 |
| HOSTNAME | localhost |

As variáveis são configuradas automaticamente pelo script `scripts/e2e-erros-server.mjs`.

## Simuladores de falhas

Os simuladores estão localizados em:

- `app/teste-erro/page.tsx`
- `app/teste-erro/teste-erro.tsx`
- `app/teste-erro/teste-erro-global.tsx`

A rota de testes e o simulador global são condicionados à variável de ambiente `E2E_TEST`.

O controle de hidratação garante que os testes somente provoquem falhas após a preparação dos componentes no navegador.

## Segurança

A variável `E2E_TEST` deve permanecer desabilitada nos ambientes reais de produção.

O build gerado para testes não deve ser utilizado para implantação em produção.

Para implantação, gere um novo build com os simuladores desabilitados e confirme que:

- A rota `/teste-erro` não está disponível.
- O simulador de erro global não está presente no DOM.
- A aplicação funciona normalmente.

## Solução de problemas

| Problema | Solução |
|---|---|
| ECONNREFUSED na porta 7340 | Verificar se o backend está em execução. |
| Painel de diagnóstico sobrepondo os botões | Utilizar o servidor standalone de testes. |
| Rota de teste retornando 404 | Verificar a inicialização pelo script E2E. |
| Porta 5174 ocupada | Encerrar o processo que estiver utilizando a porta. |
| Arquivos estáticos indisponíveis | Executar novamente o script de inicialização. |

## Última validação registrada

| Indicador | Resultado |
|---|---:|
| Testes executados | 15 |
| Testes aprovados | 15 |
| Falhas | 0 |
| Testes ignorados | 0 |
| Taxa de aprovação | 100% |
| Duração | 4 segundos |
| Erros de ESLint | 0 |

Os testes foram aprovados utilizando Next.js 16.4.6 em ambiente standalone, após as correções de lint e hidratação.

A automação por meio dos novos scripts deverá ser validada após sua inclusão no projeto.