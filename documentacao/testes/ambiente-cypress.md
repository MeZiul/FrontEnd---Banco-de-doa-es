# Ambiente de Testes E2E — Cypress

**Projeto:** Doaí — Banco de Doações  
**Versão:** 1.0  
**Data:** 06/12/2026  
**Situação:** Em revisão e adequação

---

## 1. Histórico

| Data | Versão | Descrição |
|---|---|---|
| 06/12/2026 | 1.0 | Análise da infraestrutura Cypress, identificação de inconsistências e planejamento das melhorias. |

## 2. Objetivo

Documentar a infraestrutura utilizada pelos testes automatizados E2E do Doaí, estabelecendo um padrão para configuração, inicialização, preparação de dados, execução e manutenção das suítes.

A revisão busca garantir:

- Isolamento entre desenvolvimento e testes;
- Reutilização dos recursos existentes;
- Independência entre os cenários;
- Padronização da autenticação;
- Disponibilidade das massas de dados;
- Eliminação de alterações manuais recorrentes nas variáveis de ambiente;
- Facilidade de execução em Windows e Linux.

## 3. Infraestrutura

O backend disponibiliza um ambiente exclusivo para testes Cypress por meio do Docker Compose.

| Serviço | Desenvolvimento | Cypress |
|---|---|---|
| Frontend | localhost:5173 | localhost:5173 |
| API | localhost:7340 | localhost:7341 |
| PostgreSQL | localhost:5432 | localhost:5433 |
| Banco | doai | doai_test |
| Container da API | api | api-test |
| Container do banco | postgres | postgres-test |
| Volume de imagens | vol-uploads | vol-uploads-test |
| Rate limiting | Ativo conforme configuração | Desativado |

Os ambientes utilizam bancos e volumes distintos, evitando interferências nos dados de desenvolvimento.

O frontend utiliza a mesma porta nos dois modos, portanto as execuções devem ocorrer alternadamente.

## 4. Estrutura dos testes

```text
cypress/
├── e2e/
│   ├── admin/
│   │   ├── acesso.cy.ts
│   │   ├── anuncios.cy.ts
│   │   ├── auditoria.cy.ts
│   │   ├── categorias.cy.ts
│   │   ├── dashboard.cy.ts
│   │   ├── denuncias.cy.ts
│   │   └── usuarios.cy.ts
│   ├── perfil/
│   │   ├── minhas-denuncias.cy.ts
│   │   └── pessoa-sintetica.cy.ts
│   └── doacoes/
│       ├── cadastrar-doacao.cy.ts
│       ├── jornada-completa.cy.ts
│       └── buscar-doacoes.cy.ts
├── fixtures/
│   └── doacoes/
│       └── imagem-doacao.jpg
└── support/
    ├── api.ts
    ├── commands.ts
    ├── conta-sintetica.ts
    └── e2e.ts
```

Os arquivos de jornada completa e busca representam implementações previstas para a suíte de doações.

## 5. Recursos compartilhados

### 5.1. API de suporte

Arquivo: `cypress/support/api.ts`

| Função | Responsabilidade |
|---|---|
| unico() | Gerar identificadores exclusivos. |
| entrarNaApi() | Autenticar usuários pelo Better Auth. |
| tokenAdmin() | Obter o token do administrador QA. |
| criarPessoa() | Criar e autenticar um usuário sintético. |
| pessoaDoSeed() | Autenticar um usuário previamente cadastrado. |
| api() | Executar requisições autenticadas. |
| criarAnuncio() | Preparar uma doação pela API. |
| criarDenuncia() | Preparar uma denúncia pela API. |
| comoAdmin() | Executar operações administrativas pela API. |

### 5.2. Comandos personalizados

Arquivo: `cypress/support/commands.ts`

| Comando | Responsabilidade |
|---|---|
| cy.usarSessao(token) | Configurar o cookie de autenticação do frontend. |
| cy.loginAdmin() | Autenticar o administrador do ambiente QA. |
| cy.hidratado() | Aguardar a hidratação dos componentes React. |

### 5.3. Contas sintéticas

Arquivo: `cypress/support/conta-sintetica.ts`

Responsável pela geração de usuários fictícios com CPF válido, e-mail exclusivo, senha e localização.

Também centraliza o endereço da API exclusiva de testes:

```typescript
export const API_LOCAL = "http://localhost:7341";
```

## 6. Estratégia de implementação

Os testes devem seguir, preferencialmente, as seguintes etapas:

1. Preparar as massas de dados pela API;
2. Autenticar o usuário responsável pelo cenário;
3. Acessar a funcionalidade pela interface;
4. Executar a ação que está sendo testada;
5. Validar os resultados apresentados;
6. Verificar a persistência quando aplicável;
7. Remover ou isolar os dados criados quando necessário.

A preparação pela API evita que funcionalidades externas ao cenário sejam executadas repetidamente pela interface.

Nos testes de cadastro de doação e jornada completa, a publicação pela interface faz parte do comportamento que deverá ser validado.

## 7. Seed Cypress

**Arquivo:** `src/seeds/seedCypress.js`  
**Repositório:** Backend

O seed Cypress é responsável pela preparação das contas utilizadas nos testes.

| Usuário | E-mail | Perfil |
|---|---|---|
| Denunciante | denunciante@example.test | USUARIO |
| Denunciado | denunciado@example.test | USUARIO |
| Doador | doador@example.test | USUARIO |
| Interessado | interessado@example.test | USUARIO |
| Administrador | admin@example.test | ADMINISTRADOR |

O seed utiliza operações de atualização ou criação dos usuários e das respectivas credenciais Better Auth.

Sua execução é restrita ao banco local `doai_test`, mediante a variável `ALLOW_CYPRESS_SEED=true`.

### 7.1. Categorias

Foi identificado que o seed atual não prepara categorias.

Entretanto, a função `criarAnuncio()` e o formulário de nova doação dependem da existência de pelo menos uma categoria ativa.

Propõe-se complementar o seed com categorias básicas de teste, utilizando operações idempotentes para evitar duplicidade durante novas execuções.

## 8. Inconsistências identificadas

### 8.1. Divergência entre as APIs de autenticação

**Comportamento observado:**

O usuário era criado e autenticado corretamente pela API de testes, mas o acesso à rota `/doacoes/nova` redirecionava para `/login`.

**Causa provável:**

O Cypress utilizava a API na porta 7341, enquanto o frontend estava configurado para consultar outra instância da API.

**Resultado após ajuste:**

O frontend passou a reconhecer a sessão e permitiu acessar a página de nova doação.

**Melhoria proposta:**

Centralizar a configuração do frontend de testes em um script específico, eliminando a necessidade de alterar manualmente o `.env.local`.

### 8.2. Ausência de categorias

**Comportamento observado:**

A página de nova doação apresentou a mensagem:

> Não há categorias disponíveis para anunciar.

Consequentemente, o Cypress não encontrou o campo:

```typescript
input[name="titulo"]
```

**Causa identificada no código:**

O formulário somente é renderizado quando existem categorias disponíveis, e o seed Cypress atual não garante essa pré-condição.

**Melhoria proposta:**

Adicionar categorias ativas ao seed Cypress.

### 8.3. Cache de categorias

A função `listarCategoriasFeed()`, presente em `lib/feed.ts`, utiliza revalidação de 300 segundos.

Esse comportamento pode interferir nos testes que criam, inativam ou excluem categorias e precisam observar imediatamente as alterações.

Deverá ser avaliada uma estratégia específica para o ambiente de testes, preservando o comportamento normal da aplicação.

### 8.4. Ausência de scripts específicos

O `package.json` do frontend não possui comandos específicos para inicializar o ambiente Cypress.

Propõe-se adicionar:

- `dev:cypress`;
- `cypress:open`;
- `cypress:run`.

### 8.5. Armazenamento de imagens

O Docker Compose possui um volume exclusivo para os arquivos enviados durante os testes.

Ainda é necessário verificar se as configurações do serviço de armazenamento garantem que os uploads Cypress não sejam encaminhados para um armazenamento externo compartilhado com outros ambientes.

## 9. Configuração proposta do frontend

Instalar a dependência:

```bash
npm install -D cross-env
```

Adicionar ao `package.json`:

```json
{
  "dev:cypress": "cross-env API_INTERNAL_URL=http://localhost:7341 NEXT_PUBLIC_API_URL=http://localhost:7341 DEV_LOGIN_EMAIL= DEV_LOGIN_SENHA= next dev -p 5173",
  "cypress:open": "cypress open",
  "cypress:run": "cypress run"
}
```

As variáveis serão definidas exclusivamente no processo iniciado pelo comando `dev:cypress`.

O arquivo `.env.local` poderá permanecer configurado para o desenvolvimento normal.

## 10. Inicialização do ambiente

### 10.1. Backend

Configurar as variáveis de credenciais QA no `.env` do backend:

```dotenv
CYPRESS_USER_PASSWORD=<senha-qa>
CYPRESS_ADMIN_PASSWORD=<senha-admin-qa>
```

Inicializar o serviço:

```bash
docker compose --profile cypress up -d --build api-test
```

Executar o seed:

```bash
docker compose exec api-test npm run seed:cypress
```

### 10.2. Frontend

Configurar o arquivo `cypress.env.json`:

```json
{
  "ADMIN_EMAIL": "admin@example.test",
  "ADMIN_SENHA": "<senha-admin-qa>",
  "USER_PASSWORD": "<senha-qa>"
}
```

As credenciais devem corresponder às utilizadas pelo seed do backend.

Após a implementação dos scripts propostos, iniciar o frontend com:

```bash
npm run dev:cypress
```

### 10.3. Executar os testes

Interface gráfica:

```bash
npm run cypress:open
```

Todas as suítes:

```bash
npm run cypress:run
```

Suíte específica:

```bash
npm run cypress:run -- --spec "cypress/e2e/doacoes/cadastrar-doacao.cy.ts"
```

Desenvolvimento normal:

```bash
npm run dev
```

### Execução da suíte de páginas personalizadas de erro

A suíte `cypress/e2e/paginas-erro.cy.ts` utiliza um ambiente específico, distinto do ambiente Cypress convencional.

A aplicação deve ser executada em modo de produção, com a variável `E2E_TEST=true`, permitindo o funcionamento dos simuladores de Error Boundary e Global Error.

| Configuração | Valor |
|---|---|
| Porta do frontend | 5174 |
| NODE_ENV | production |
| E2E_TEST | true |
| Navegador | Chrome |
| Script de preparação | tests/e2e-erros-server.mjs |

**Inicialização do ambiente:**

```bash
npm run test:erros:setup
```

**Execução dos testes:**

```bash
npm run test:erros -- --browser chrome
```

A execução convencional na porta 5173 não disponibiliza os simuladores de erro quando a variável E2E_TEST está desabilitada, fazendo com que a rota `/teste-erro` apresente a página 404.

#### Resultado da validação — 06/12/2026

| Cenário | Testes | Aprovados |
|---|---:|---:|
| Página 404 | 6 | 6 |
| Error Boundary | 5 | 5 |
| Global Error | 4 | 4 |
| **Total** | **15** | **15** |

- Taxa de aprovação: 100%.
- Tempo de execução: 4 segundos.
- Falhas: 0.
- Testes ignorados: 0.

A suíte foi validada com sucesso utilizando a infraestrutura originalmente prevista pelo projeto, sem necessidade de alterações em seus testes automatizados.

## 11. Boas práticas

- Não executar testes E2E contra a API de produção.
- Não utilizar dados pessoais reais nas massas de teste.
- Não versionar credenciais, tokens ou arquivos de ambiente privados.
- Utilizar identificadores exclusivos nos registros criados.
- Reutilizar os helpers e comandos compartilhados.
- Evitar esperas com tempo fixo.
- Priorizar seletores estáveis e atributos semânticos.
- Garantir independência entre os cenários.
- Não simular respostas de sucesso quando o objetivo for validar a integração real.
- Não ignorar indiscriminadamente exceções da aplicação.
- Preservar o isolamento entre banco, API e armazenamento.

## 12. Plano de adequação

| ID | Atividade | Situação |
|---|---|---|
| INF-01 | Analisar a infraestrutura Cypress existente | Concluído |
| INF-02 | Diagnosticar o redirecionamento para login | Concluído |
| INF-03 | Identificar a ausência de categorias no seed | Concluído |
| INF-04 | Adicionar scripts Cypress ao package.json | A implementar |
| INF-05 | Complementar o seed Cypress com categorias | A implementar |
| INF-06 | Verificar o isolamento do armazenamento de imagens | Pendente |
| INF-07 | Avaliar o cache de categorias durante os testes | Pendente |
| INF-08 | Revisar os helpers compartilhados | Pendente |
| INF-09 | Disponibilizar exemplo das credenciais Cypress | Pendente |
| INF-10 | Executar as suítes existentes para verificar regressões | Pendente |
| INF-11 | Atualizar a documentação das suítes | Pendente |
| INF-12 | Retomar os testes de doações | Pendente |

## 13. Critérios de aceite

- [ ] O frontend de testes pode ser iniciado sem alterar manualmente o `.env.local`.
- [ ] A API Cypress utiliza exclusivamente o banco `doai_test`.
- [ ] O seed garante usuários e categorias necessários aos testes.
- [ ] A execução repetida do seed não gera duplicidades.
- [ ] Os uploads de teste permanecem isolados.
- [ ] Os comandos funcionam em Windows e Linux.
- [ ] As suítes administrativas e de perfil continuam funcionando.
- [ ] O formulário de nova doação é renderizado corretamente.
- [ ] O teste ST-01 é executado com sucesso.
- [ ] A documentação corresponde à implementação efetiva.

## 14. Referências internas

### Frontend

- `README.md`
- `package.json`
- `cypress.config.ts`
- `cypress/support/api.ts`
- `cypress/support/commands.ts`
- `cypress/support/conta-sintetica.ts`
- `lib/auth-server.ts`
- `lib/auth-native-client.ts`
- `lib/feed.ts`
- `documentacao/testes/suite/painel-administrativo.md`
- `documentacao/testes/suite/doacoes.md`

### Backend

- `README.md`
- `package.json`
- `docker-compose.yml`
- `src/seeds/seedCypress.js`

---

**Observação:** este documento registra o diagnóstico da infraestrutura e as melhorias propostas. As alterações pendentes somente deverão ser consideradas concluídas após implementação e validação dos testes.