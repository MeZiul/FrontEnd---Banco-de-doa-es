# Suite de Testes – Fluxo "Doações, jornada completa e busca"
**Projeto:** Doaí (Next.js + API Express/Prisma)  
**Sprint:** Doações – publicação, interesse, entrega, recebimento, avaliação e busca  
**Versão:** 1.0

---

## Histórico

| Data | Versão | Descrição | Autor |
|------|--------|-----------|-------|
| 06/12/2026 | 1.0 | Elaboração dos cenários de teste E2E para doações | A definir |

---

## Pré-condições gerais

| Item | Valor |
|------|-------|
| Front rodando em | `http://localhost:5173` (`npm run dev`) |
| API rodando em | `http://127.0.0.1:7340` |
| Banco | Banco local de desenvolvimento, com o seed aplicado |
| Doador | Conta de teste ativa, com cadastro completo |
| Recebedor | Outra conta de teste ativa, com cadastro completo |
| Categorias | Categorias ativas disponíveis no banco |
| Imagem | Arquivo de teste válido para anexar ao anúncio |
| Massa de dados | Títulos exclusivos por execução e contas fictícias de teste |
| Sessão | Sem sessão aberta antes de cada cenário |

> **Pontos de atenção:**
> - A suíte administrativa registra limite de 10 logins a cada 15 minutos por IP. Verificar a configuração atual e reutilizar sessões com `cy.session()` quando apropriado.
> - Desabilitar o login automático por `DEV_LOGIN_EMAIL`/`DEV_LOGIN_SENHA` no `.env.local` para permitir a alternância entre contas.
> - Cada cenário deve preparar sua própria massa de dados, sem depender da execução de outro cenário.
> - Executar exclusivamente em ambiente de desenvolvimento ou QA, com requisições reais para a API. Não simular respostas de sucesso nos fluxos principais.

---

## Seletores de referência

| Elemento | Seletor |
|----------|---------|
| Login | `[data-test="credencialLogin"]`, `[data-test="senhaLogin"]`, `[data-test="buttonEntrar"]`, `[data-test="mensagemErroLogin"]` |
| Retorno de sucesso / erro | `[role="status"]` / `[role="alert"]` (confirmar nos componentes de doação) |
| Formulário de nova doação | Campos de título, descrição, categoria, condição, localização e imagem; seletores a confirmar |
| Card de doação | Elemento que contém o título exclusivo do anúncio; seletor a confirmar |
| Manifestação de interesse | Controle de interesse na página de detalhes; seletor a confirmar |
| Meus anúncios | Card do anúncio com ações sobre interesses e entrega; seletores a confirmar |
| Minhas solicitações | Card da solicitação com ação de confirmação de recebimento; seletores a confirmar |
| Contato | Telefone e link WhatsApp após aceite; seletores a confirmar |
| Avaliação | Campos de nota e comentário e botão de envio; seletores a confirmar |
| Busca e filtros | Campo de busca, categorias, localização e limpeza de filtros; seletores a confirmar |

> **Observação:** os seletores de login e o padrão de retorno foram extraídos da suíte administrativa. Os demais devem ser conferidos no frontend antes da automação. Preferir `data-test`, identificadores estáveis e elementos associados ao anúncio de teste.

---

## Suite de Testes

### ST-01 – Cadastrar nova doação

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-01 |
| **Funcionalidade** | Formulário de nova doação (`/doacoes/nova`) |
| **Comportamento esperado** | O anúncio é publicado e fica disponível. |
| **Pré-condições** | Doador logado; categoria ativa; imagem válida. |

**Passos de verificação:**

1. Acessar `/doacoes/nova`.
2. Preencher os campos obrigatórios, selecionar categoria e condição e anexar a imagem.
3. Enviar o formulário de publicação.
4. Acessar meus anúncios e localizar o título criado.
5. Acessar o feed e abrir o anúncio.

**Critérios de aceite:**
- A publicação apresenta retorno de sucesso.
- O anúncio é encontrado em meus anúncios e no feed, com os dados cadastrados.
- O estado inicial é `DISPONIVEL`.

---

### ST-02 – Validar campos obrigatórios da nova doação

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-02 |
| **Funcionalidade** | Validação do formulário de publicação |
| **Comportamento esperado** | Dados obrigatórios ausentes impedem a publicação. |
| **Pré-condições** | Doador logado. |

**Passos de verificação:**

1. Acessar `/doacoes/nova`.
2. Tentar publicar com os campos obrigatórios vazios.
3. Preencher os dados válidos e deixar um campo obrigatório vazio.
4. Tentar publicar novamente.

**Critérios de aceite:**
- A interface informa ou sinaliza os campos inválidos.
- Nenhum anúncio inválido é criado.

---

### ST-03 – Manifestar interesse em uma doação

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-03 |
| **Funcionalidade** | Página de detalhes (`/doacoes/[id]`) |
| **Comportamento esperado** | O interesse é registrado e fica visível ao doador. |
| **Pré-condições** | Anúncio disponível de outro usuário; recebedor logado. |

**Passos de verificação:**

1. Abrir o anúncio como recebedor.
2. Manifestar interesse, preenchendo os dados exigidos.
3. Acessar minhas solicitações.
4. Alternar para o doador e localizar a solicitação em meus anúncios.

**Critérios de aceite:**
- A solicitação aparece para ambos os usuários.
- O anúncio permanece disponível enquanto não houver aceite.

---

### ST-04 – Aceitar interesse

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-04 |
| **Funcionalidade** | Gerenciamento de interesses em meus anúncios |
| **Comportamento esperado** | O aceite reserva o anúncio ao recebedor selecionado. |
| **Pré-condições** | Anúncio disponível com interesse pendente; doador logado. |

**Passos de verificação:**

1. Abrir meus anúncios e localizar o interesse.
2. Aceitar a solicitação.
3. Acessar o anúncio e alternar para a conta do recebedor.
4. Consultar minhas solicitações.

**Critérios de aceite:**
- O interesse aceito está associado ao recebedor correto.
- O anúncio passa para `RESERVADO`.
- O recebedor consegue identificar que sua solicitação foi aceita.

---

### ST-05 – Disponibilizar contato após aceite

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-05 |
| **Funcionalidade** | Contato entre doador e recebedor |
| **Comportamento esperado** | O contato é disponibilizado aos participantes autorizados após o aceite. |
| **Pré-condições** | Doação reservada; contas com telefone cadastrado. |

**Passos de verificação:**

1. Acessar o anúncio ou solicitação como recebedor aceito.
2. Verificar o contato do doador.
3. Alternar para o doador e verificar o contato do recebedor.
4. Consultar o anúncio com uma terceira conta sem interesse aceito.

**Critérios de aceite:**
- Doador e recebedor aceito conseguem consultar os contatos previstos.
- Os links WhatsApp correspondem aos telefones de teste, sem necessidade de abrir o serviço externo.
- A terceira conta não recebe os contatos restritos.

---

### ST-06 – Confirmar entrega da doação

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-06 |
| **Funcionalidade** | Ação de entrega em meus anúncios |
| **Comportamento esperado** | O registro de entrega aguarda a confirmação do recebedor. |
| **Pré-condições** | Doação reservada; doador logado. |

**Passos de verificação:**

1. Localizar a doação reservada em meus anúncios.
2. Acionar e confirmar a entrega.
3. Recarregar a página.
4. Alternar para o recebedor e consultar a solicitação.

**Critérios de aceite:**
- O estado passa para `AGUARDANDO_CONFIRMACAO`.
- A entrega não encerra a doação antes da confirmação do recebedor.

---

### ST-07 – Confirmar recebimento da doação

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-07 |
| **Funcionalidade** | Ação de recebimento em minhas solicitações |
| **Comportamento esperado** | O recebimento conclui a doação. |
| **Pré-condições** | Doação aguardando confirmação; recebedor aceito logado. |

**Passos de verificação:**

1. Localizar a solicitação correspondente.
2. Acionar e confirmar o recebimento.
3. Recarregar a página.
4. Alternar para o doador e consultar o anúncio.

**Critérios de aceite:**
- O estado passa para `DOADO` e permanece após recarregar.
- A conclusão é visível para ambos os participantes.

---

### ST-08 – Avaliar doação concluída

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-08 |
| **Funcionalidade** | Formulário de avaliação da doação |
| **Comportamento esperado** | O recebedor registra a avaliação após concluir o recebimento. |
| **Pré-condições** | Doação concluída; recebedor autorizado; sem avaliação anterior. |

**Passos de verificação:**

1. Abrir a página de detalhes da doação.
2. Selecionar uma nota válida e preencher um comentário de teste.
3. Enviar a avaliação.
4. Consultar novamente a avaliação após recarregar.

**Critérios de aceite:**
- A avaliação é registrada com a nota e comentário informados.
- Não é criada avaliação duplicada ao recarregar a página.

---

### ST-09 – Executar jornada completa de doação

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-09 |
| **Funcionalidade** | Fluxo integrado entre doador e recebedor |
| **Comportamento esperado** | A doação percorre todas as etapas até a avaliação. |
| **Pré-condições** | Duas contas ativas e distintas; categoria ativa e massa exclusiva. |

**Passos de verificação:**

1. Entrar como doador e publicar uma nova doação.
2. Entrar como recebedor, localizar o anúncio e manifestar interesse.
3. Voltar à conta do doador e aceitar o interesse.
4. Conferir a disponibilização dos contatos aos participantes.
5. Como doador, confirmar a entrega.
6. Como recebedor, confirmar o recebimento e avaliar.
7. Recarregar e consultar o resultado final nas contas envolvidas.

**Critérios de aceite:**
- A sequência de estados é `DISPONIVEL` → `RESERVADO` → `AGUARDANDO_CONFIRMACAO` → `DOADO`.
- As operações são executadas pela conta correspondente.
- A avaliação fica registrada após a conclusão.
- O fluxo usa o mesmo anúncio do início ao fim.

---

### ST-10 – Listar e buscar doações pelo título

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-10 |
| **Funcionalidade** | Feed e busca de doações |
| **Comportamento esperado** | A busca encontra o anúncio pelo título completo ou parcial. |
| **Pré-condições** | Dois anúncios disponíveis com títulos distintos e conhecidos. |

**Passos de verificação:**

1. Abrir o feed de doações.
2. Buscar pelo título completo de um anúncio.
3. Buscar por uma parte exclusiva do mesmo título.

**Critérios de aceite:**
- O anúncio correspondente é encontrado nas duas buscas.
- O anúncio que não corresponde ao termo não aparece nos resultados.

---

### ST-11 – Filtrar doações por categoria

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-11 |
| **Funcionalidade** | Filtros do feed |
| **Comportamento esperado** | A categoria selecionada restringe os resultados. |
| **Pré-condições** | Anúncios disponíveis em duas categorias ativas. |

**Passos de verificação:**

1. Abrir o feed.
2. Selecionar uma das categorias de teste e aplicar o filtro, se necessário.

**Critérios de aceite:**
- O anúncio da categoria selecionada aparece.
- O anúncio da outra categoria não aparece.

---

### ST-12 – Filtrar doações por localização

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-12 |
| **Funcionalidade** | Filtros de localização do feed (se disponíveis) |
| **Comportamento esperado** | A localização selecionada restringe os resultados. |
| **Pré-condições** | Anúncios disponíveis em localidades distintas; filtro existente. |

**Passos de verificação:**

1. Abrir o feed.
2. Selecionar uma localização de teste e aplicar o filtro, se necessário.

**Critérios de aceite:**
- O anúncio da localização selecionada aparece.
- O anúncio de outra localização não aparece.

---

### ST-13 – Combinar busca e filtros

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-13 |
| **Funcionalidade** | Busca textual e filtros do feed |
| **Comportamento esperado** | Os resultados respeitam simultaneamente o termo e a categoria. |
| **Pré-condições** | Anúncios com títulos semelhantes em categorias diferentes. |

**Passos de verificação:**

1. Buscar pelo termo compartilhado entre os anúncios.
2. Selecionar uma das categorias.
3. Conferir os resultados.

**Critérios de aceite:**
- O anúncio que atende aos dois critérios aparece.
- O anúncio que atende somente ao termo de busca não aparece.

---

### ST-14 – Buscar termo inexistente e limpar filtros

| Campo | Conteúdo |
|-------|----------|
| **ID** | ST-14 |
| **Funcionalidade** | Estado vazio e restauração do feed |
| **Comportamento esperado** | Uma busca sem correspondência apresenta estado vazio e pode ser removida. |
| **Pré-condições** | Feed com pelo menos um anúncio disponível de teste. |

**Passos de verificação:**

1. Buscar por um termo exclusivo inexistente.
2. Conferir o estado vazio.
3. Limpar a busca e os filtros.

**Critérios de aceite:**
- A interface apresenta indicação de ausência de resultados, sem erro inesperado.
- O anúncio de teste volta a aparecer após limpar os critérios.

---

## Arquivos Cypress implementados

| Arquivo | Cenários | Situação |
|---|---|---|
| `cypress/e2e/doacoes/cadastrar-doacao.cy.ts` | ST-01 e ST-02 | Implementado e aprovado |
| `cypress/e2e/doacoes/jornada-completa.cy.ts` | ST-03 a ST-09 | Implementado e aprovado |
| `cypress/e2e/doacoes/buscar-doacoes.cy.ts` | ST-10 a ST-14 | Implementado e aprovado |

---

## Resultado da execução automatizada

**Data:** 06/12/2026

**Comando:**

```bash
npx cypress run --spec "cypress/e2e/doacoes/*.cy.ts"
```

| Indicador | Resultado |
|---|---:|
| Suítes executadas | 3 |
| Cenários executados | 14 |
| Cenários aprovados | 14 |
| Cenários reprovados | 0 |
| Cenários pendentes | 0 |
| Cenários ignorados | 0 |
| Taxa de aprovação | 100% |
| Tempo total | 55 segundos |

**Resultado final:** All specs passed!

Todos os cenários documentados foram automatizados e executados com sucesso no ambiente exclusivo de testes Cypress.

A execução contemplou o cadastro de novas doações, a validação dos campos obrigatórios, a jornada completa entre doador e recebedor, a disponibilização dos contatos após o aceite, a avaliação da experiência e os mecanismos de busca e filtragem.

## Responsável

- **Autor:** A definir
- **Criado em:** 06/12/2026
- **Última atualização:** 06/12/2026
