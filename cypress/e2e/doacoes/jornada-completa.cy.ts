import { api, criarAnuncio, criarPessoa, unico, type Anuncio, type Pessoa } from "../../support/api";

type Interesse = {
  _id: string;
  status: string;
  usuario_interessado_id: { _id: string };
};

type Detalhe = Anuncio & { interesse_aceito_id?: string };
type Avaliacao = {
  _id: string;
  nota: number;
  comentario: string;
  item_id: { _id: string };
  avaliador_id: { _id: string };
  avaliado_id: { _id: string };
};

const MENSAGEM = "Tenho interesse nesta doação de teste.";
const UUID = /^\/doacoes\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

describe("Suite Jornada de Doações – ST-03 a ST-09", () => {
  let doador: Pessoa;
  let recebedor: Pessoa;
  let anuncio: Anuncio;
  let interesseId: string;

  beforeEach(() => {
    interesseId = "";
    criarPessoa("Doador").then(pessoa => {
      doador = pessoa;
    });
    criarPessoa("Recebedor").then(pessoa => {
      recebedor = pessoa;
    });
  });

  function entrar(pessoa: Pessoa, rota: string) {
    cy.usarSessao(pessoa.token);
    cy.visit(rota);
  }

  function prepararAnuncio() {
    return criarAnuncio(doador, `Doação QA ${unico()}`)
      .then(anuncioCriado => {
        anuncio = anuncioCriado;
      });
  }

  function prepararInteresse() {
    return api<Interesse>(recebedor.token, "POST", "interesses", {
      item_id: anuncio._id,
      mensagem_interessado: MENSAGEM,
    }).then(interesse => {
      interesseId = interesse._id;
    });
  }

  function prepararAceite() {
    return api(doador.token, "PUT", `interesses/${interesseId}/aceitar`, {});
  }

  function prepararEntrega() {
    return api(doador.token, "PUT", `itemdoacao/${anuncio._id}/confirmar-entrega`, {});
  }

  function prepararRecebimento() {
    return api(recebedor.token, "PUT", `itemdoacao/${anuncio._id}/confirmar-recebimento`, {});
  }

  function verificarEstado(status: string) {
    return api<Detalhe>(doador.token, "GET", `itemdoacao/${anuncio._id}`).then(item => {
      expect(item._id).to.equal(anuncio._id);
      expect(item.status).to.equal(status);
      if (interesseId && status !== "DISPONIVEL") {
        expect(item.interesse_aceito_id).to.equal(interesseId);
      }
    });
  }

  function cardAnuncio() {
    return cy.contains("article h2", anuncio.titulo, { timeout: 15000 }).closest("article");
  }

  function cardSolicitacao() {
    return cy.contains("h3", anuncio.titulo, { timeout: 15000 }).closest("div.flex-1");
  }

  function abrirAnuncios() {
    entrar(doador, "/perfil/meus-anuncios");
  }

  function abrirSolicitacoes() {
    entrar(recebedor, "/perfil/minhas-solicitacoes");
  }

  function abrirInteressados() {
    cardAnuncio().contains("button", "Ver interessados").hidratado().click();
    cardAnuncio().contains(recebedor.nome, { timeout: 15000 }).should("be.visible");
  }

  function manifestarPelaTela() {
    entrar(recebedor, `/doacoes/${anuncio._id}`);
    cy.get('textarea[name="mensagem_interessado"]').hidratado().type(MENSAGEM);
    cy.contains("button", "Tenho interesse").click();
    cy.contains('[role="status"]', "Interesse enviado.", { timeout: 15000 }).should("be.visible");

    api<{ docs: Interesse[] }>(
      recebedor.token,
      "GET",
      `interesses?usuario_interessado_id=${recebedor.id}`,
    ).then(({ docs }) => {
      expect(docs).to.have.length(1);
      interesseId = docs[0]._id;
      expect(docs[0].status).to.equal("PENDENTE");
    });
  }

  function aceitarPelaTela() {
    abrirAnuncios();
    abrirInteressados();
    cardAnuncio().contains("button", "Aceitar interessado").click();
    cardAnuncio().contains("Reservado", { timeout: 15000 }).should("be.visible");
    verificarEstado("RESERVADO");

    api<Interesse>(recebedor.token, "GET", `interesses/${interesseId}`).then(interesse => {
      expect(interesse.status).to.equal("ACEITO");
      expect(interesse.usuario_interessado_id._id).to.equal(recebedor.id);
    });

    abrirSolicitacoes();
    cardSolicitacao().contains(/^Aceito$/).should("be.visible");
  }

  function conferirLink(contato: Pessoa) {
    const numero = contato.telefone.replace(/\D/g, "");
    const completo = numero.length <= 11 ? `55${numero}` : numero;

    cy.contains(`Telefone de ${contato.nome}:`).should("be.visible");
    cy.contains("a", "Conversar no WhatsApp").should(link => {
      const url = new URL(String(link.attr("href")));
      expect(url.origin).to.equal("https://wa.me");
      expect(url.pathname).to.equal(`/${completo}`);
      expect(url.searchParams.get("text")).to.contain(anuncio.titulo);
    });
  }

  function conferirContatos() {
    abrirSolicitacoes();
    cardSolicitacao().within(() => conferirLink(doador));

    abrirAnuncios();
    abrirInteressados();
    cardAnuncio().within(() => conferirLink(recebedor));
  }

  function entregarPelaTela() {
    abrirAnuncios();
    cardAnuncio().contains("button", "Confirmar entrega").hidratado().click();
    cardAnuncio().contains("button", /^Confirmar$/).click();
    cardAnuncio().contains("Aguardando confirmação", { timeout: 15000 }).should("be.visible");

    cy.reload();
    cardAnuncio().contains("Aguardando confirmação").should("be.visible");
    verificarEstado("AGUARDANDO_CONFIRMACAO");

    abrirSolicitacoes();
    cardSolicitacao().contains("O doador confirmou a entrega.").should("be.visible");
    cardSolicitacao().contains("button", "Confirmar que recebi").should("be.visible");
  }

  function receberPelaTela() {
    abrirSolicitacoes();
    cardSolicitacao().contains("button", "Confirmar que recebi").hidratado().click();
    cardSolicitacao()
      .contains("Recebimento confirmado. Esta doação foi concluída.", { timeout: 15000 })
      .should("be.visible");

    cy.reload();
    cardSolicitacao()
      .contains("Recebimento confirmado. Esta doação foi concluída.")
      .should("be.visible");

    verificarEstado("DOADO");
    abrirAnuncios();
    cardAnuncio().contains(/^Doado$/).should("be.visible");
  }

  function avaliarPelaTela() {
    const comentario = `Avaliação QA ${unico()}`;

    entrar(recebedor, `/doacoes/${anuncio._id}`);
    cy.get('select[name="nota"]').hidratado().select("5");
    cy.get('textarea[name="comentario"]').type(comentario);
    cy.contains("button", "Enviar avaliação").click();
    cy.contains('[role="status"]', "Avaliação registrada.", { timeout: 15000 }).should("be.visible");

    cy.visit("/perfil/minhas-avaliacoes");
    cy.contains(comentario).should("be.visible");
    cy.reload();
    cy.contains(comentario).should("be.visible");

    api<{ docs: Avaliacao[] }>(recebedor.token, "GET", "avaliacoes?page=1&limite=100")
      .then(({ docs }) => {
        const feitas = docs.filter(avaliacao =>
          avaliacao.item_id._id === anuncio._id
          && avaliacao.avaliador_id._id === recebedor.id
        );
        expect(feitas).to.have.length(1);
        expect(feitas[0].nota).to.equal(5);
        expect(feitas[0].comentario).to.equal(comentario);
        expect(feitas[0].avaliado_id._id).to.equal(doador.id);
      });
  }

  function publicarPelaTela(titulo: string) {
    entrar(doador, "/doacoes/nova");
    cy.get('input[name="titulo"]').hidratado().type(titulo);
    cy.get('textarea[name="descricao"]').type("Doação criada pela jornada completa Cypress.");
    cy.get('select[name="categoria_id"] option:not([disabled])')
      .first()
      .then(opcao => {
        cy.get('select[name="categoria_id"]').select(String(opcao.val()));
      });
    cy.get('select[name="condicao_item"]').select("USADO_BOM");
    cy.contains("button", "Publicar doação").click();
    cy.contains('[role="status"]', "Sua doação está disponível.", { timeout: 15000 })
      .should("be.visible");
    cy.contains("a", "Ver anúncio e conferir fotos").click();
    cy.location("pathname", { timeout: 15000 })
      .should("match", UUID)
      .then(pathname => {
        anuncio = {
          _id: pathname.split("/").pop()!,
          titulo,
          status: "DISPONIVEL",
        };
      });
  }

  it("ST-03 – Manifestar interesse em uma doação", () => {
    cy.then(() => prepararAnuncio());
    cy.then(() => manifestarPelaTela());
    cy.then(() => {
      abrirSolicitacoes();
      cardSolicitacao().contains("Aguardando aprovação").should("be.visible");
      abrirAnuncios();
      abrirInteressados();
      cardAnuncio().contains(MENSAGEM).should("be.visible");
      cardAnuncio().contains("Status: Pendente").should("be.visible");
      verificarEstado("DISPONIVEL");
    });
  });

  it("ST-04 – Aceitar interesse", () => {
    cy.then(() => prepararAnuncio());
    cy.then(() => prepararInteresse());
    cy.then(() => aceitarPelaTela());
    cy.then(() => {
      entrar(recebedor, `/doacoes/${anuncio._id}`);
      cy.contains("article", "Reservado").should("be.visible");
    });
  });

  it("ST-05 – Disponibilizar contato após aceite", () => {
    cy.then(() => prepararAnuncio());
    cy.then(() => prepararInteresse());
    cy.then(() => prepararAceite());
    cy.then(() => conferirContatos());
    cy.then(() => {
      criarPessoa("Terceiro").then(terceiro => {
        entrar(terceiro, `/doacoes/${anuncio._id}`);
        cy.contains("h1", anuncio.titulo).should("be.visible");
        cy.contains("a", "Conversar no WhatsApp").should("not.exist");
        cy.contains(`Telefone de ${doador.nome}:`).should("not.exist");
        cy.contains(`Telefone de ${recebedor.nome}:`).should("not.exist");
      });
    });
  });

  it("ST-06 – Confirmar entrega da doação", () => {
    cy.then(() => prepararAnuncio());
    cy.then(() => prepararInteresse());
    cy.then(() => prepararAceite());
    cy.then(() => entregarPelaTela());
  });

  it("ST-07 – Confirmar recebimento da doação", () => {
    cy.then(() => prepararAnuncio());
    cy.then(() => prepararInteresse());
    cy.then(() => prepararAceite());
    cy.then(() => prepararEntrega());
    cy.then(() => receberPelaTela());
  });

  it("ST-08 – Avaliar doação concluída", () => {
    cy.then(() => prepararAnuncio());
    cy.then(() => prepararInteresse());
    cy.then(() => prepararAceite());
    cy.then(() => prepararEntrega());
    cy.then(() => prepararRecebimento());
    cy.then(() => avaliarPelaTela());
  });

  it("ST-09 – Executar jornada completa de doação", () => {
    const titulo = `Jornada QA ${unico()}`;

    cy.then(() => publicarPelaTela(titulo));
    cy.then(() => verificarEstado("DISPONIVEL"));
    cy.then(() => {
      entrar(recebedor, `/busca?busca=${encodeURIComponent(titulo)}`);
      cy.contains("h3", titulo).should("be.visible");
    });
    cy.then(() => manifestarPelaTela());
    cy.then(() => verificarEstado("DISPONIVEL"));
    cy.then(() => aceitarPelaTela());
    cy.then(() => conferirContatos());
    cy.then(() => entregarPelaTela());
    cy.then(() => receberPelaTela());
    cy.then(() => avaliarPelaTela());
    cy.then(() => verificarEstado("DOADO"));
  });
});
