import { PERSONAGENS, type Nome, type Personagem } from "./cena";
import { aproximar, escolherPorPeso, limitar, olharPara, passoMola, reacaoAoClique, sortear, type Mola } from "./fisica";

// Motor da turminha: um único laço requestAnimationFrame, molas para tudo e nenhum
// re-render do React. Nunca lê o conteúdo dos campos, só foco, id e tipo.

export type Humor = "tranquilo" | "atento" | "timido" | "espiando" | "ansioso" | "triste" | "festa";
type Ponto = { x: number; y: number };

type Expressao = {
  curva: number; abre: number; onda: number; torto: number;
  palpebra: number; assimetria: number; pupila: number;
  sobrancelha: number; sobrAltura: number;
  rubor: number; suor: number; virar: number;
};

const CHAVES = ["curva", "abre", "onda", "torto", "palpebra", "assimetria", "pupila", "sobrancelha", "sobrAltura", "rubor", "suor", "virar"] as const;

const RAPIDEZ: Record<keyof Expressao, number> = {
  curva: 6, abre: 8, onda: 6, torto: 5, palpebra: 9, assimetria: 7, pupila: 6,
  sobrancelha: 6, sobrAltura: 6, rubor: 3, suor: 3, virar: 4.2,
};

type Extras = { abaE: number; abaD: number; folhaE: number; folhaD: number; folhaM: number; cobre: number; cima: number; aceno: number; alcance: number; vapor: number };
const EXTRAS: Extras = { abaE: 0, abaD: 0, folhaE: -28, folhaD: 28, folhaM: 0, cobre: 0, cima: 0, aceno: 0, alcance: 0, vapor: 0 };

type Ator = {
  p: Personagem;
  el: Record<string, Element | null>;
  inclinacao: Mola; salto: Mola; achatar: Mola;
  expr: Expressao;
  extras: Extras;
  pupila: Ponto;
  cabeca: Ponto;
  alvoAleatorio: (() => Ponto | null) | null;
  trocaEm: number;
  piscaEm: number; piscaInicio: number;
  agitacao: number;
  fase: number;
  sobre: { expr: Partial<Expressao>; ate: number } | null;
  olharForcado: { alvo: () => Ponto | null; ate: number } | null;
  inclinacaoEvento: number;
  extrasEvento: Partial<Extras>;
  cliques: number[];
  irritadoAte: number;
  proximaMania: number;
  saltosAgendados: { em: number; forca: number }[];
};

type Prop = { x: number; y: number; rot: number; escala: number; escalaX: number; opacidade: number; atual: number };

type Evento = {
  nome: string;
  peso: number;
  duracao: number;
  iniciar: (m: MotorTurminha) => void;
  quadro: (m: MotorTurminha, ts: number) => void;
  encerrar?: (m: MotorTurminha) => void;
  clique?: (m: MotorTurminha, alvo: string, ts: number) => void;
  estado?: Record<string, number | string>;
};

const SENSIVEIS = new Set(["password", "confirm-password", "cpf"]);

function campoSensivel(elemento: Element | null): HTMLInputElement | null {
  if (!elemento) return null;
  const campo = elemento instanceof HTMLInputElement ? elemento : elemento.closest("div")?.querySelector("input") ?? null;
  if (!campo) return null;
  return SENSIVEIS.has(campo.id) || campo.type === "password" ? campo : null;
}

export function humorDoFoco(elemento: Element | null): Humor {
  const sensivel = campoSensivel(elemento);
  if (sensivel && (elemento === sensivel || elemento?.getAttribute("aria-pressed") !== null)) {
    return sensivel.type === "text" && sensivel.id !== "cpf" ? "espiando" : "timido";
  }
  if (elemento instanceof HTMLInputElement || elemento instanceof HTMLSelectElement || elemento instanceof HTMLTextAreaElement) return "atento";
  return "tranquilo";
}

function caminhoBoca(curva: number, abre: number, onda: number, torto: number, largura: number): string {
  const L = 7 * largura;
  if (onda > 0.45) {
    const a = 2.4 * onda;
    const passo = (2 * L) / 4;
    return `M${-L} 0 q${passo / 2} ${-a} ${passo} 0 t${passo} 0 t${passo} 0 t${passo} 0`;
  }
  const cantoE = -curva * 2.4 - torto * 2.2;
  const cantoD = -curva * 2.4 + torto * 1.2;
  const meio = curva * 6 * (1 - abre * 0.3);
  if (abre < 0.07) return `M${-L} ${cantoE} Q0 ${meio} ${L} ${cantoD}`;
  const cima = curva * 2.5 - abre * 3;
  const baixo = curva * 6 + abre * 13;
  return `M${-L} ${cantoE} Q0 ${cima} ${L} ${cantoD} Q0 ${baixo} ${-L} ${cantoE}Z`;
}

const VIZINHOS: [Nome, Nome][] = [["ursinho", "livro"], ["livro", "caixa"], ["caixa", "caneca"], ["caneca", "vaso"]];

export class MotorTurminha {
  private svg: SVGSVGElement;
  private atores = new Map<Nome, Ator>();
  private props = new Map<string, { el: Element | null; estado: Prop }>();
  private quadro = 0;
  private anterior = 0;
  private rodando = false;
  agora = 0;

  humor: Humor = "tranquilo";
  private humorDesde = 0;
  private travadoAte = 0;

  private ponteiro: { x: number; y: number } | null = null;
  private ultimoMovimento = -Infinity;
  private limiarParado = sortear(2500, 4000);
  private campo: Ponto | null = null;
  private lampadaBalanco: Mola = { valor: 0, velocidade: 0 };

  private evento: Evento | null = null;
  private eventoInicio = 0;
  private ultimoEvento = "";
  private proximoEvento = 0;

  private confete: { x: number; y: number; vx: number; vy: number; rot: number; vr: number; vida: number }[] = [];
  private estrelas: { x: number; y: number; vida: number }[] = [];
  private coracoes: { x: number; y: number; vida: number }[] = [];

  readonly reduzido: boolean;

  constructor(svg: SVGSVGElement) {
    this.svg = svg;
    this.reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = (chave: string) => svg.querySelector(`[data-p="${chave}"]`);
    PERSONAGENS.forEach((p, indice) => {
      const el: Record<string, Element | null> = {};
      for (const parte of ["raiz", "cabeca", "rosto", "olhoE", "olhoD", "pupilaE", "pupilaD", "sobrE", "sobrD", "boca", "bochechaE", "bochechaD", "suor", "sombra", "abaE", "abaD", "folhaE", "folhaD", "folhaM", "bracoE", "bracoD", "vapor", "fio0", "fio1", "fio2"]) {
        el[parte] = q(`${p.nome}.${parte}`);
      }
      this.atores.set(p.nome, {
        p, el,
        inclinacao: { valor: 0, velocidade: 0 }, salto: { valor: 0, velocidade: 0 }, achatar: { valor: 0, velocidade: 0 },
        expr: { curva: 0.5, abre: 0, onda: 0, torto: 0, palpebra: p.personalidade.sonolencia, assimetria: 0, pupila: 1, sobrancelha: 0, sobrAltura: 0, rubor: 0, suor: 0, virar: 0 },
        extras: { ...EXTRAS },
        pupila: { x: 0, y: 0 }, cabeca: { x: 0, y: 0 },
        alvoAleatorio: null, trocaEm: 0,
        piscaEm: sortear(...p.personalidade.piscada), piscaInicio: -1,
        agitacao: 0, fase: indice * 1.7 + Math.random() * 3,
        sobre: null, olharForcado: null, inclinacaoEvento: 0, extrasEvento: {},
        cliques: [], irritadoAte: 0, proximaMania: sortear(5000, 11000), saltosAgendados: [],
      });
    });
    for (const nome of ["pacote", "passaro", "borboleta", "zzz", "passaro.asa", "borboleta.asas", "z0", "z1", "z2"]) {
      this.props.set(nome, { el: q(nome), estado: { x: -200, y: -200, rot: 0, escala: 1, escalaX: 1, opacidade: 0, atual: 0 } });
    }
    this.proximoEvento = sortear(3000, 6000);
  }

  // ---------- ciclo ----------

  retomar() {
    if (this.rodando) return;
    this.rodando = true;
    this.anterior = performance.now();
    const passo = (instante: number) => {
      if (!this.rodando) return;
      const dt = Math.min((instante - this.anterior) / 1000, 0.05);
      this.anterior = instante;
      this.agora += dt * 1000;
      this.atualizar(dt);
      this.quadro = requestAnimationFrame(passo);
    };
    this.quadro = requestAnimationFrame(passo);
  }

  pausar() {
    this.rodando = false;
    cancelAnimationFrame(this.quadro);
  }

  // ---------- entradas ----------

  private paraCena(clienteX: number, clienteY: number): Ponto | null {
    const matriz = this.svg.getScreenCTM();
    if (!matriz) return null;
    const ponto = new DOMPoint(clienteX, clienteY).matrixTransform(matriz.inverse());
    return { x: ponto.x, y: ponto.y };
  }

  moverPonteiro(clienteX: number, clienteY: number) {
    if (this.agora - this.ultimoMovimento > this.limiarParado) this.limiarParado = sortear(2500, 4000);
    this.ultimoMovimento = this.agora;
    this.ponteiro = { x: clienteX, y: clienteY };
  }

  // Mouse saiu da página ou a janela perdeu o foco: o olhar livre começa na hora.
  ponteiroSaiu() {
    this.ultimoMovimento = -Infinity;
  }

  focoMudou(elemento: Element | null) {
    if (this.agora < this.travadoAte) return;
    const novo = humorDoFoco(elemento);
    if (novo === "atento" && elemento) {
      const r = elemento.getBoundingClientRect();
      this.campo = this.paraCena(r.left + Math.min(r.width, 180) / 2, r.top + r.height / 2);
    }
    this.mudarHumor(novo);
  }

  digitou(alvo: Element) {
    if (campoSensivel(alvo)) {
      for (const a of this.atores.values()) a.agitacao = Math.min(1, a.agitacao + 0.22 * (1 + a.p.personalidade.inquieto));
      return;
    }
    const r = alvo.getBoundingClientRect();
    this.campo = this.paraCena(r.left + Math.min(r.width, 180) / 2, r.top + r.height / 2);
    // Um pulinho de vez em quando, cada um no seu ritmo, sem virar pipoca.
    for (const a of this.atores.values()) {
      if (Math.random() < 0.35 * a.p.personalidade.energia && Math.abs(a.salto.valor) < 1) a.salto.velocidade += (35 + Math.random() * 30) * a.p.personalidade.energia;
    }
  }

  enviou() {
    this.mudarHumor("ansioso");
    this.travadoAte = this.agora + 6000;
  }

  errou() {
    this.mudarHumor("triste");
    this.travadoAte = this.agora + 4500;
  }

  // Login aceito: comemoração. Devolve quanto o formulário deve esperar antes de navegar.
  comemorar(): number {
    if (this.reduzido || !this.rodando) return 0;
    this.cancelarEvento();
    this.mudarHumor("festa");
    this.travadoAte = this.agora + 4000;
    let i = 0;
    for (const a of this.atores.values()) {
      a.saltosAgendados.push({ em: this.agora + i * 90, forca: 330 }, { em: this.agora + 640 + i * 70, forca: 220 });
      i++;
    }
    const emissores = [this.topo("ursinho"), this.topo("caixa"), this.topo("vaso")];
    this.confete = Array.from({ length: 42 }, (_, n) => {
      const origem = emissores[n % emissores.length];
      return {
        x: origem.x + sortear(-20, 20), y: origem.y + sortear(-10, 10),
        vx: sortear(-200, 200), vy: sortear(-560, -280),
        rot: sortear(0, 360), vr: sortear(-600, 600), vida: sortear(1.3, 1.8),
      };
    });
    const ursinho = this.topo("ursinho");
    this.coracoes = [0, 1, 2].map(n => ({ x: ursinho.x + (n - 1) * 26, y: ursinho.y + 20, vida: 1.4 + n * 0.15 }));
    return 1500;
  }

  clicar(alvo: string, clienteX: number, clienteY: number) {
    const ponto = this.paraCena(clienteX, clienteY);
    if (!ponto) return;
    this.moverPonteiro(clienteX, clienteY);
    if (alvo === "lampada") {
      this.lampadaBalanco.velocidade += (ponto.x < 300 ? 1 : -1) * 70;
      return;
    }
    if (this.evento?.clique && (alvo === "passaro" || alvo === "pacote")) {
      this.evento.clique(this, alvo, (this.agora - this.eventoInicio) / 1000);
      return;
    }
    const a = this.atores.get(alvo as Nome);
    if (!a) return;
    const { p } = a;
    const u = (ponto.x - p.x) / (p.escala * p.largura / 2);
    const v = ((ponto.y - p.base) / p.escala + p.altura / 2) / (p.altura / 2);
    const forca = this.reduzido ? 0.25 : 0.65 + 0.45 * p.personalidade.energia;
    const reacao = reacaoAoClique(u, v, forca);
    a.inclinacao.velocidade += reacao.impulsoInclinacao;
    a.salto.velocidade += reacao.impulsoSalto;
    a.achatar.velocidade += reacao.impulsoAchatar * 7;

    a.cliques = a.cliques.filter(t => this.agora - t < 2500);
    a.cliques.push(this.agora);
    const paciencia = p.nome === "livro" ? 3 : p.nome === "vaso" ? 6 : 4;
    if (a.cliques.length >= paciencia) {
      // Cutucou demais: fica emburrado e vira a cara por um tempo.
      a.cliques = [];
      a.irritadoAte = this.agora + 1700;
      this.expressar(p.nome, { sobrancelha: 1, curva: -0.25, abre: 0, virar: u > 0 ? -0.7 : 0.7, rubor: 0.4 }, 1700);
    } else {
      const porZona: Record<string, Partial<Expressao>> = {
        topo: { palpebra: 0.85, onda: 0.6, abre: 0.25, sobrancelha: -0.6 },
        lado: { sobrAltura: 1, abre: 0.55, curva: 0.1, pupila: 0.75 },
        base: { curva: 1, abre: 0.6, rubor: 0.7, palpebra: 0.4 },
        meio: { curva: 1, abre: 0.45, palpebra: 0.55, rubor: 0.5 },
      };
      const extra: Partial<Expressao> = p.nome === "ursinho" ? { rubor: 0.9 } : p.nome === "vaso" ? { palpebra: 0.5 } : {};
      this.expressar(p.nome, { ...porZona[reacao.zona], ...extra }, 950);
      this.forcarOlhar(p.nome, () => ponto, 800);
    }
    // Os vizinhos reparam.
    for (const outro of this.atores.values()) {
      if (outro === a) continue;
      const distancia = Math.abs(outro.p.x - p.x);
      if (distancia < 240 && Math.random() < 0.8) {
        this.forcarOlhar(outro.p.nome, () => this.rosto(p.nome), 900 + Math.random() * 500);
        if (distancia < 150) outro.inclinacao.velocidade += (p.x > outro.p.x ? 1 : -1) * 12;
      }
    }
    if (!this.reduzido) this.estrelas.push({ x: ponto.x, y: ponto.y, vida: 0.6 });
    if (this.estrelas.length > 6) this.estrelas.shift();
  }

  // ---------- ajudantes usados pelos eventos ----------

  ator(nome: Nome) { return this.atores.get(nome)!; }

  topo(nome: Nome): Ponto {
    const p = this.ator(nome).p;
    return { x: p.x, y: p.base - p.altura * p.escala };
  }

  rosto(nome: Nome): Ponto {
    const p = this.ator(nome).p;
    return { x: p.x + p.rosto.x * p.escala, y: p.base + p.rosto.y * p.escala };
  }

  expressar(nome: Nome, expr: Partial<Expressao>, ms: number) {
    this.ator(nome).sobre = { expr, ate: this.agora + ms };
  }

  forcarOlhar(nome: Nome, alvo: () => Ponto | null, ms: number) {
    this.ator(nome).olharForcado = { alvo, ate: this.agora + ms };
  }

  impulso(nome: Nome, impulso: { inclinacao?: number; salto?: number; achatar?: number }) {
    if (this.reduzido) return;
    const a = this.ator(nome);
    a.inclinacao.velocidade += impulso.inclinacao ?? 0;
    a.salto.velocidade += impulso.salto ?? 0;
    a.achatar.velocidade += impulso.achatar ?? 0;
  }

  prop(nome: string, valores: Partial<Prop>) {
    const prop = this.props.get(nome);
    if (prop) Object.assign(prop.estado, valores);
  }

  coracao(x: number, y: number) {
    if (this.coracoes.length < 4) this.coracoes.push({ x, y, vida: 1.4 });
  }

  // ---------- humor ----------

  private mudarHumor(novo: Humor) {
    if (novo === this.humor) return;
    this.humor = novo;
    this.humorDesde = this.agora;
    if (novo !== "tranquilo") this.cancelarEvento();
  }

  private cancelarEvento() {
    if (!this.evento) return;
    this.evento.encerrar?.(this);
    for (const [nome, prop] of this.props) if (!nome.includes(".") && !/^z\d$/.test(nome)) prop.estado.opacidade = 0;
    for (const a of this.atores.values()) { a.inclinacaoEvento = 0; a.extrasEvento = {}; a.olharForcado = null; }
    this.evento = null;
    this.proximoEvento = this.agora + sortear(5000, 9000);
  }

  // ---------- quadro ----------

  private atualizar(dt: number) {
    const t = this.agora / 1000;
    if (this.humor === "festa" && this.agora > this.travadoAte) this.mudarHumor("tranquilo");
    if ((this.humor === "triste" || this.humor === "ansioso") && this.agora > this.travadoAte) this.focoMudou(document.activeElement);

    this.agendarEventos();
    if (this.evento) {
      const ts = (this.agora - this.eventoInicio) / 1000;
      if (ts >= this.evento.duracao) this.encerrarEvento();
      else this.evento.quadro(this, ts);
    }

    const ponteiroAtivo = this.ponteiro !== null && this.agora - this.ultimoMovimento < this.limiarParado;
    const ponteiroCena = ponteiroAtivo && this.ponteiro ? this.paraCena(this.ponteiro.x, this.ponteiro.y) : null;

    for (const a of this.atores.values()) this.atualizarAtor(a, dt, t, ponteiroCena);
    this.atualizarCenario(dt, t);
  }

  private agendarEventos() {
    if (this.reduzido || this.evento || this.humor !== "tranquilo" || this.agora < this.proximoEvento) return;
    const disponiveis = EVENTOS.filter(e => e.nome !== this.ultimoEvento);
    const escolhido = escolherPorPeso(disponiveis.map(e => ({ peso: e.peso, item: e })));
    this.evento = { ...escolhido, estado: {} };
    this.eventoInicio = this.agora;
    this.ultimoEvento = escolhido.nome;
    this.evento.iniciar(this);
  }

  private encerrarEvento() {
    if (!this.evento) return;
    this.evento.encerrar?.(this);
    for (const a of this.atores.values()) { a.inclinacaoEvento = 0; a.extrasEvento = {}; }
    this.evento = null;
    // Respiro entre acontecimentos: nem saturado, nem raro.
    this.proximoEvento = this.agora + sortear(5500, 10500);
  }

  private alvoTimido(a: Ator, ts: number, e: Expressao, x: Partial<Extras>): Ponto | null | undefined {
    const espiando = this.humor === "espiando";
    switch (a.p.personalidade.timidez) {
      case "vaivem": {
        if (ts < 1.7 && !espiando) {
          Object.assign(e, { virar: 0.95 * Math.sin(ts * 7.4), palpebra: 0, sobrAltura: 0.9, abre: 0.3, suor: 0.4, curva: 0 });
        } else {
          Object.assign(e, { virar: -1, palpebra: 0.95, onda: 1, suor: 1, sobrancelha: -0.6 });
        }
        return undefined;
      }
      case "espiadinha": {
        const ciclo = (ts - 1.8) % 4.4;
        if (ts > 1.8 && ciclo < 0.5) {
          Object.assign(e, { virar: -0.25, palpebra: 0.05, sobrAltura: 1, abre: 0.2, suor: 0.7, curva: 0 });
          return this.campo ?? undefined;
        }
        Object.assign(e, { virar: -1, palpebra: 0.95, onda: 0.8, suor: 0.7, sobrancelha: -0.8 });
        return undefined;
      }
      case "travessa": {
        if (espiando) {
          Object.assign(e, { virar: 0.1, palpebra: 0.05, assimetria: 0.95, torto: 1, curva: 0.9, rubor: 0.5 });
          return this.campo ?? undefined;
        }
        const ciclo = ts % 3.4;
        if (ts > 1.2 && ciclo > 2.6) {
          Object.assign(e, { virar: -0.1, palpebra: 0.15, assimetria: 0.8, torto: 0.9, curva: 0.6 });
          return this.campo ?? undefined;
        }
        Object.assign(e, { virar: -0.75, palpebra: 0.6, assimetria: 0.3, torto: 0.8, curva: 0.4 });
        return undefined;
      }
      case "zen": {
        x.folhaE = -150; x.folhaD = 150; x.folhaM = 6;
        Object.assign(e, { palpebra: 1, curva: 0.3, suor: 0 });
        return undefined;
      }
      case "cobreOlhos": {
        x.cobre = espiando ? 0.6 : 1;
        Object.assign(e, espiando ? { palpebra: 0, sobrAltura: 1, abre: 0.4, rubor: 0.8 } : { palpebra: 0.8, onda: 0.6, rubor: 0.8, suor: 0.3 });
        return espiando ? this.campo ?? undefined : undefined;
      }
    }
  }

  private atualizarAtor(a: Ator, dt: number, t: number, ponteiro: Ponto | null) {
    const { p } = a;
    const pers = p.personalidade;
    const ts = (this.agora - this.humorDesde) / 1000;
    const e: Expressao = { curva: 0.5, abre: 0, onda: 0, torto: 0, palpebra: pers.sonolencia, assimetria: 0, pupila: 1, sobrancelha: 0, sobrAltura: 0, rubor: 0, suor: 0, virar: 0 };
    const x: Partial<Extras> = {};
    let alvo: Ponto | null | undefined;
    let alvoSalto = 0;
    let inclinacaoHumor = 0;

    // Rosto de repouso de cada um.
    if (p.nome === "livro") Object.assign(e, { curva: 0.4, sobrancelha: -0.15 });
    if (p.nome === "caixa") Object.assign(e, { curva: 0.75, abre: 0.08 });
    if (p.nome === "caneca") Object.assign(e, { curva: 0.5, torto: 0.6 });
    if (p.nome === "vaso") Object.assign(e, { curva: 0.35 });
    if (p.nome === "ursinho") Object.assign(e, { curva: 0.85, rubor: 0.25 });

    switch (this.humor) {
      case "atento":
        Object.assign(e, { curva: 0.35, abre: p.nome === "caneca" ? 0 : 0.22, sobrAltura: 0.4, palpebra: Math.max(0, pers.sonolencia - 0.15) });
        if (p.nome === "caneca") e.torto = 0.7;
        alvo = this.campo ?? undefined;
        break;
      case "ansioso":
        Object.assign(e, { curva: 0.05, abre: 0.15, sobrAltura: 0.75, pupila: 0.75, palpebra: 0 });
        alvoSalto = -Math.abs(Math.sin(t * 6 + a.fase)) * 6 * pers.energia;
        alvo = this.campo ?? null;
        break;
      case "triste":
        Object.assign(e, { curva: -0.85, abre: 0.04, sobrancelha: -0.85, palpebra: 0.35, torto: 0 });
        inclinacaoHumor = (p.x < 300 ? 1 : -1) * 3;
        alvo = { x: p.x, y: p.base + 120 };
        x.abaE = 40; x.abaD = 40; x.folhaE = -70; x.folhaD = 70; x.folhaM = 12;
        break;
      case "festa":
        Object.assign(e, { curva: 1, abre: 0.75, palpebra: 0.45, rubor: 1, sobrAltura: 0.6, torto: 0 });
        alvo = null;
        x.abaE = -30 * Math.abs(Math.sin(t * 12)); x.abaD = -30 * Math.abs(Math.sin(t * 12 + 1)); x.folhaE = -48; x.folhaD = 48; x.cima = 1;
        break;
      case "timido":
      case "espiando":
        alvo = this.alvoTimido(a, ts, e, x);
        break;
      default:
        if (ponteiro) alvo = ponteiro;
    }

    // Olhar livre: cada um com seu ponto e seu tempo.
    if (alvo === undefined && (this.humor === "tranquilo" || this.humor === "timido" || this.humor === "espiando")) {
      if (this.agora > a.trocaEm || !a.alvoAleatorio) {
        a.alvoAleatorio = this.sortearOlhar(a);
        a.trocaEm = this.agora + sortear(...pers.trocaOlhar);
      }
      if (this.humor === "tranquilo") alvo = a.alvoAleatorio();
    }

    if (a.olharForcado && this.agora < a.olharForcado.ate && (this.humor === "tranquilo" || this.humor === "festa")) alvo = a.olharForcado.alvo();
    if (a.sobre && this.agora < a.sobre.ate) Object.assign(e, a.sobre.expr);
    Object.assign(x, a.extrasEvento);

    // Piscar.
    if (a.piscaInicio < 0 && this.agora > a.piscaEm) a.piscaInicio = this.agora;
    let piscada = 0;
    if (a.piscaInicio >= 0) {
      const duracao = pers.sonolencia > 0.3 ? 260 : 150;
      const progresso = (this.agora - a.piscaInicio) / duracao;
      if (progresso >= 1) { a.piscaInicio = -1; a.piscaEm = this.agora + sortear(...pers.piscada); }
      else piscada = Math.sin(Math.PI * progresso);
    }

    for (const chave of CHAVES) a.expr[chave] = aproximar(a.expr[chave], e[chave], dt, RAPIDEZ[chave]);
    for (const chave of Object.keys(EXTRAS) as (keyof Extras)[]) {
      a.extras[chave] = aproximar(a.extras[chave], x[chave] ?? EXTRAS[chave], dt, chave === "vapor" ? 2.5 : 6);
    }
    a.agitacao = aproximar(a.agitacao, 0, dt, 1.2);

    // Pupilas e cabeça seguem o alvo com a pressa de cada um.
    const olhoX = p.x + p.rosto.x * p.escala;
    const olhoY = p.base + p.rosto.y * p.escala;
    const desejo = alvo ? olharPara(alvo.x - olhoX, alvo.y - olhoY, p.rosto.raio * 0.42) : { x: 0, y: 0 };
    const rapidez = pers.rapidezOlhar * (this.humor === "tranquilo" ? 1 : 1.25);
    a.pupila.x = aproximar(a.pupila.x, desejo.x, dt, rapidez);
    a.pupila.y = aproximar(a.pupila.y, desejo.y, dt, rapidez);
    a.cabeca.x = aproximar(a.cabeca.x, desejo.x * 0.6, dt, rapidez * 0.6);
    a.cabeca.y = aproximar(a.cabeca.y, desejo.y * 0.45, dt, rapidez * 0.6);

    // Manias e saltos agendados.
    if (this.humor === "tranquilo" && !this.evento && this.agora > a.proximaMania) {
      a.proximaMania = this.agora + sortear(6000, 14000) / (0.5 + pers.inquieto);
      if (!this.reduzido) {
        if (Math.random() < 0.5) a.salto.velocidade += 55 * pers.energia;
        else a.inclinacao.velocidade += (Math.random() < 0.5 ? -1 : 1) * 30 * pers.energia;
      }
    }
    a.saltosAgendados = a.saltosAgendados.filter(s => {
      if (this.agora < s.em) return true;
      if (!this.reduzido) { a.salto.velocidade += s.forca * pers.energia; a.achatar.velocidade -= 3; }
      return false;
    });

    // Corpo: molas com balanço.
    const inclinacaoOlhar = alvo ? limitar((alvo.x - p.x) / 60, -3, 3) * (0.4 + pers.inquieto) : 0;
    passoMola(a.inclinacao, inclinacaoOlhar + inclinacaoHumor + a.inclinacaoEvento, dt, 80, 8);
    passoMola(a.salto, -alvoSalto, dt, 150, 11);
    passoMola(a.achatar, 0, dt, 170, 11);
    if (a.salto.valor < 0) { a.salto.valor = 0; a.salto.velocidade = Math.abs(a.salto.velocidade) * 0.25; }

    const timido = this.humor === "timido" || this.humor === "espiando";
    const tremor = this.reduzido ? 0 : (a.agitacao * 1.8 + (timido && pers.timidez !== "zen" ? 0.35 + pers.inquieto * 0.5 : 0));
    const vibra = Math.sin(t * 43 + a.fase) * tremor;
    const respira = this.reduzido ? 0 : Math.sin(t * 1.7 + a.fase) * 0.012;
    const estica = limitar(-a.salto.velocidade * 0.00035, -0.06, 0.08);
    const sx = p.escala * (1 + a.achatar.valor * 0.1 - estica * 0.5);
    const sy = p.escala * (1 - a.achatar.valor * 0.16 + respira + estica);

    const el = a.el;
    el.raiz?.setAttribute("transform", `translate(${(p.x + vibra * 0.6).toFixed(2)} ${(p.base - a.salto.valor).toFixed(2)}) rotate(${(a.inclinacao.valor + vibra).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
    el.sombra?.setAttribute("transform", `translate(${p.x} ${p.base + 3}) scale(${(1 - Math.min(a.salto.valor, 60) / 140).toFixed(3)}) translate(${-p.x} ${-(p.base + 3)})`);

    const ex = a.expr;
    const { distancia, raio } = p.rosto;
    el.cabeca?.setAttribute("transform", `translate(${(p.rosto.x + a.cabeca.x).toFixed(2)} ${(p.rosto.y + a.cabeca.y).toFixed(2)})`);
    el.rosto?.setAttribute("transform", `translate(${(ex.virar * 10).toFixed(2)} 0) scale(${(1 - Math.abs(ex.virar) * 0.32).toFixed(3)} 1)`);
    const virarPupila = ex.virar * raio * 0.35;
    for (const [lado, sinal] of [["E", -1], ["D", 1]] as const) {
      const palpebra = limitar(Math.max(ex.palpebra + (sinal === -1 ? Math.max(0, ex.assimetria) : Math.max(0, -ex.assimetria)) * 0.8, piscada), 0, 1);
      el[`olho${lado}`]?.setAttribute("transform", `translate(${sinal * distancia} 0) scale(1 ${(1 - palpebra * 0.9).toFixed(3)})`);
      el[`pupila${lado}`]?.setAttribute("transform", `translate(${(a.pupila.x + virarPupila).toFixed(2)} ${a.pupila.y.toFixed(2)}) scale(${ex.pupila.toFixed(3)})`);
      const baseY = -raio - 5 - ex.sobrAltura * 4 + palpebra * 2;
      const interno = ex.sobrancelha * 3;
      const externo = -ex.sobrancelha * 1.2;
      const xi = sinal * distancia - sinal * 2;
      const xe = sinal * distancia + sinal * 7;
      el[`sobr${lado}`]?.setAttribute("d", `M${xe.toFixed(1)} ${(baseY + externo).toFixed(1)} L${xi.toFixed(1)} ${(baseY + interno).toFixed(1)}`);
      el[`bochecha${lado}`]?.setAttribute("opacity", (ex.rubor * 0.55).toFixed(3));
    }
    el.boca?.setAttribute("d", caminhoBoca(ex.curva, ex.abre, ex.onda, ex.torto, p.rosto.larguraBoca));
    const bocaAberta = ex.abre >= 0.07 && ex.onda <= 0.45;
    el.boca?.setAttribute("fill", bocaAberta ? "#172554" : "none");
    const gota = (t * 0.8 + a.fase) % 1;
    el.suor?.setAttribute("transform", `translate(${distancia + raio + 2} ${-raio - 6 + gota * 9})`);
    el.suor?.setAttribute("opacity", (ex.suor * (1 - gota)).toFixed(3));

    // Peças próprias.
    const xa = a.extras;
    if (p.nome === "caixa") {
      el.abaE?.setAttribute("transform", `translate(-75 -112) rotate(${(-xa.abaE).toFixed(2)})`);
      el.abaD?.setAttribute("transform", `translate(75 -112) rotate(${xa.abaD.toFixed(2)})`);
    }
    if (p.nome === "vaso") {
      const balanca = this.reduzido ? 0 : Math.sin(t * 1.3 + a.fase) * 3;
      el.folhaE?.setAttribute("transform", `rotate(${(xa.folhaE + balanca).toFixed(2)} 0 -66)`);
      el.folhaD?.setAttribute("transform", `rotate(${(xa.folhaD - balanca).toFixed(2)} 0 -66)`);
      el.folhaM?.setAttribute("transform", `rotate(${(xa.folhaM + balanca * 0.6).toFixed(2)} 0 -66)`);
    }
    if (p.nome === "ursinho") {
      for (const [lado, sinal] of [["E", -1], ["D", 1]] as const) {
        const cobre = xa.cobre;
        const cima = Math.max(xa.cima, sinal === 1 ? Math.max(xa.aceno, xa.alcance) : 0);
        const px = sinal * (44 + (16 - 44) * cobre + (52 - 44) * cima);
        const py = -60 + (-122 + 60) * cobre + (-128 + 60) * cima;
        const onda = sinal === 1 ? Math.sin(t * 11) * 24 * xa.aceno : 0;
        const rot = sinal * (20 + (-12 - 20) * cobre + (150 - 20) * cima) + onda;
        el[`braco${lado}`]?.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${rot.toFixed(2)})`);
      }
    }
    if (p.nome === "caneca") {
      el.vapor?.setAttribute("opacity", xa.vapor.toFixed(3));
      for (let i = 0; i < 3; i++) {
        const fase = (t * 0.6 + i / 3) % 1;
        el[`fio${i}`]?.setAttribute("transform", `translate(0 ${(-fase * 22).toFixed(2)})`);
        el[`fio${i}`]?.setAttribute("opacity", Math.sin(Math.PI * fase).toFixed(3));
      }
    }
  }

  // Cada um escolhe para onde olhar: cenário, colegas, quem está na tela ou o que estiver acontecendo.
  private sortearOlhar(a: Ator): () => Ponto | null {
    const outros = [...this.atores.values()].filter(o => o !== a);
    const vizinho = VIZINHOS.find(par => par.includes(a.p.nome));
    const parceiro = vizinho ? (vizinho[0] === a.p.nome ? vizinho[1] : vizinho[0]) : outros[0].p.nome;
    const ponto = { x: sortear(-40, 640), y: sortear(-30, 330) };
    const colega = outros[Math.floor(Math.random() * outros.length)].p.nome;
    const opcoes: { peso: number; item: () => Ponto | null }[] = [
      { peso: 3, item: () => ponto },
      { peso: 1.6, item: () => this.rosto(colega) },
      { peso: a.p.nome === "ursinho" ? 2 : 1, item: () => this.rosto(parceiro) },
      { peso: a.p.nome === "caneca" || a.p.nome === "ursinho" ? 1.6 : 0.8, item: () => null },
      { peso: 0.7, item: () => ({ x: 900, y: 180 }) },
      { peso: a.p.nome === "vaso" ? 1.4 : 0.5, item: () => ({ x: a.p.x + sortear(-40, 40), y: a.p.base + 90 }) },
    ];
    return escolherPorPeso(opcoes);
  }

  private elementos = new Map<string, Element | null>();

  // Busca cada peça do cenário uma vez só; o laço roda 60 vezes por segundo.
  private peca(chave: string) {
    if (!this.elementos.has(chave)) this.elementos.set(chave, this.svg.querySelector(`[data-p="${chave}"]`));
    return this.elementos.get(chave) ?? null;
  }

  private atualizarCenario(dt: number, t: number) {
    const q = (chave: string) => this.peca(chave);

    passoMola(this.lampadaBalanco, 0, dt, 22, 1.4);
    q("lampada")?.setAttribute("transform", `rotate(${this.lampadaBalanco.valor.toFixed(2)} 300 -20)`);

    for (const { el, estado } of this.props.values()) {
      estado.atual = aproximar(estado.atual, estado.opacidade, dt, 9);
      el?.setAttribute("opacity", estado.atual.toFixed(3));
      el?.setAttribute("transform", `translate(${estado.x.toFixed(2)} ${estado.y.toFixed(2)}) rotate(${estado.rot.toFixed(2)}) scale(${(estado.escala * estado.escalaX).toFixed(3)} ${estado.escala.toFixed(3)})`);
    }

    this.confete = this.confete.filter(c => (c.vida -= dt) > 0);
    for (let i = 0; i < 42; i++) {
      const el = q(`confete${i}`);
      const c = this.confete[i];
      if (!c) { el?.setAttribute("opacity", "0"); continue; }
      c.vy += 900 * dt;
      c.vx *= 1 - 1.2 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
      el?.setAttribute("transform", `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.rot.toFixed(1)}) scale(1 ${Math.abs(Math.cos(c.rot / 40)).toFixed(2)})`);
      el?.setAttribute("opacity", Math.min(1, c.vida / 0.4).toFixed(3));
    }

    this.estrelas = this.estrelas.filter(s => (s.vida -= dt) > 0);
    for (let i = 0; i < 6; i++) {
      const el = q(`estrela${i}`);
      const s = this.estrelas[i];
      if (!s) { el?.setAttribute("opacity", "0"); continue; }
      const progresso = 1 - s.vida / 0.6;
      el?.setAttribute("transform", `translate(${s.x.toFixed(1)} ${(s.y - progresso * 18).toFixed(1)}) rotate(${(progresso * 90).toFixed(1)}) scale(${(0.6 + progresso * 0.8).toFixed(2)})`);
      el?.setAttribute("opacity", (1 - progresso).toFixed(3));
    }

    this.coracoes = this.coracoes.filter(c => (c.vida -= dt) > 0);
    for (let i = 0; i < 4; i++) {
      const el = q(`coracao${i}`);
      const c = this.coracoes[i];
      if (!c) { el?.setAttribute("opacity", "0"); continue; }
      c.y -= 34 * dt;
      el?.setAttribute("transform", `translate(${(c.x + Math.sin(t * 5 + i) * 4).toFixed(1)} ${c.y.toFixed(1)}) scale(${Math.min(1, 1.4 - c.vida + 0.4).toFixed(2)})`);
      el?.setAttribute("opacity", Math.min(1, c.vida / 0.5).toFixed(3));
    }

    // Luz: o evento da lâmpada guarda o brilho no próprio estado; fora dele a luz é estável.
    const brilho = this.evento?.nome === "lampada" ? Number(this.evento.estado?.brilho ?? 1) : 1;
    q("lampada.bulbo")?.setAttribute("opacity", (0.25 + 0.75 * brilho).toFixed(3));
    q("lampada.halo")?.setAttribute("opacity", (0.55 * brilho).toFixed(3));
    const escuro = q("escuro");
    const escuroAtual = Number(escuro?.getAttribute("opacity") ?? 0);
    escuro?.setAttribute("opacity", aproximar(escuroAtual, (1 - brilho) * 0.55, dt, 7).toFixed(3));
  }
}

// ---------- eventos de repouso ----------

const NOMES: Nome[] = ["ursinho", "livro", "caixa", "caneca", "vaso"];

function todosOlham(m: MotorTurminha, alvo: () => { x: number; y: number } | null, ms: number, exceto: Nome[] = []) {
  for (const nome of NOMES) if (!exceto.includes(nome)) m.forcarOlhar(nome, alvo, ms);
}

function curva(a: { x: number; y: number }, c: { x: number; y: number }, b: { x: number; y: number }, k: number) {
  const u = 1 - k;
  return { x: u * u * a.x + 2 * u * k * c.x + k * k * b.x, y: u * u * a.y + 2 * u * k * c.y + k * k * b.y };
}

const suave = (k: number) => k * k * (3 - 2 * k);

const EVENTOS: Evento[] = [
  {
    nome: "passaro", peso: 1.3, duracao: 7.4,
    iniciar(m) {
      const hospede = NOMES[Math.floor(Math.random() * NOMES.length)];
      const topo = m.topo(hospede);
      this.estado = { hospede, px: topo.x + (hospede === "vaso" ? 26 : hospede === "caneca" ? -12 : 4), py: topo.y + (hospede === "vaso" ? 92 : 0) - 14, saida: 4.9 };
    },
    quadro(m, ts) {
      const s = this.estado!;
      const pouso = { x: Number(s.px), y: Number(s.py) };
      const hospede = s.hospede as Nome;
      const saida = Number(s.saida);
      const ave = { x: 0, y: 0 };
      let asa = 0;
      let direcao = -1;
      if (ts < 1.6) {
        const k = suave(ts / 1.6);
        Object.assign(ave, curva({ x: 680, y: 20 }, { x: pouso.x + 140, y: pouso.y - 120 }, pouso, k));
        asa = Math.sin(ts * 34);
      } else if (ts < saida) {
        const hop = ts - 1.6;
        const pulinho = hop % 1.1 < 0.25 ? Math.sin(((hop % 1.1) / 0.25) * Math.PI) * 6 : 0;
        Object.assign(ave, { x: pouso.x, y: pouso.y - pulinho - m.ator(hospede).salto.valor });
        direcao = Math.floor(hop / 1.4) % 2 === 0 ? -1 : 1;
        if (!s.pousou) {
          s.pousou = 1;
          m.impulso(hospede, { achatar: 6 });
          const reacao: Record<Nome, Parameters<MotorTurminha["expressar"]>[1]> = {
            ursinho: { curva: 1, rubor: 0.9, abre: 0.3 },
            livro: { sobrAltura: 1, abre: 0.4, suor: 0.6, curva: 0 },
            caixa: { curva: 1, abre: 0.6 },
            vaso: { palpebra: 0.5, curva: 0.7 },
            caneca: { torto: 1, curva: 0.8 },
          };
          m.expressar(hospede, reacao[hospede], 2600);
          if (hospede === "caixa") m.impulso("caixa", { salto: 120 });
        }
      } else {
        const k = (ts - saida) / (7.4 - saida);
        Object.assign(ave, curva(pouso, { x: pouso.x - 60, y: pouso.y - 140 }, { x: -70, y: -30 }, suave(k)));
        asa = Math.sin(ts * 34);
      }
      m.prop("passaro", { x: ave.x, y: ave.y, escalaX: direcao === -1 ? -1 : 1, opacidade: ts > 7.1 ? 0 : 1 });
      m.prop("passaro.asa", { x: 0, y: asa * 3, rot: asa * 30, escala: 1, escalaX: 1, opacidade: 1 });
      todosOlham(m, () => ({ x: ave.x, y: ave.y }), 300, ts < 1.6 ? ["vaso"] : []);
      if (ts > 1.6 && ts < saida) m.forcarOlhar(hospede, () => ({ x: pouso.x, y: pouso.y - 40 }), 300);
    },
    clique(_m, alvo, ts) {
      if (alvo === "passaro" && ts > 1.6 && ts < Number(this.estado!.saida)) this.estado!.saida = ts;
    },
    encerrar(m) { m.prop("passaro", { opacidade: 0 }); },
  },
  {
    nome: "pacote", peso: 1, duracao: 6.2,
    iniciar(m) {
      this.estado = { x: m.topo("caixa").x + sortear(-25, 25), y: -40, vy: 0, rot: 0, vx: 0, fase: 0, desliza: 3.6 };
    },
    quadro(m, ts) {
      const s = this.estado as Record<string, number>;
      const caixa = m.ator("caixa");
      const topo = m.topo("caixa").y - 12 - caixa.salto.valor;
      const dt = 1 / 60;
      if (s.fase === 0) {
        s.vy += 900 * dt; s.y += s.vy * dt;
        if (s.y >= topo) {
          s.y = topo; s.vy = -s.vy * 0.3;
          if (Math.abs(s.vy) < 60) { s.fase = 1; s.vy = 0; }
          m.impulso("caixa", { achatar: 7 });
          m.expressar("caixa", { sobrAltura: 1, abre: 0.6, curva: 0.2 }, 900);
          m.forcarOlhar("caixa", () => ({ x: s.x, y: s.y - 60 }), 1200);
        }
      } else if (s.fase === 1) {
        s.y = topo;
        if (ts > 1.4 && ts < 1.5) m.expressar("caixa", { curva: 1, abre: 0.5, rubor: 0.6 }, 1800);
        if (ts > 2.2 && ts < 2.25) m.impulso("caixa", { salto: 90 });
        if (ts >= s.desliza) s.fase = 2;
      } else {
        s.rot = Math.min(45, s.rot + 70 * dt);
        s.vx += 180 * dt;
        s.x += s.vx * dt;
        if (s.x > m.topo("caixa").x + 70) { s.vy += 900 * dt; s.y += s.vy * dt; } else s.y = topo;
        if (ts > s.desliza && ts < s.desliza + 0.05) m.expressar("caixa", { curva: 0.05, sobrancelha: -0.5 }, 1400);
      }
      m.prop("pacote", { x: s.x, y: s.y, rot: s.rot, opacidade: s.y > 420 ? 0 : 1 });
      todosOlham(m, () => ({ x: s.x, y: s.y }), 300, ts < 1 ? [] : ["vaso"]);
    },
    clique(_m, alvo, ts) {
      const s = this.estado as Record<string, number>;
      if (alvo === "pacote" && s.fase === 1) s.desliza = ts;
    },
    encerrar(m) { m.prop("pacote", { opacidade: 0 }); },
  },
  {
    nome: "lampada", peso: 0.7, duracao: 4.8,
    iniciar() { this.estado = { brilho: 1, proximo: 0 }; },
    quadro(m, ts) {
      const s = this.estado as Record<string, number>;
      if (ts < 1.1 || (ts > 2.3 && ts < 2.9)) {
        if (ts > s.proximo) { s.brilho = Math.random() < 0.5 ? sortear(0.1, 0.4) : 1; s.proximo = ts + sortear(0.05, 0.12); }
      } else s.brilho = ts < 2.3 ? 0.04 : 1;
      if (ts < 1.1) todosOlham(m, () => ({ x: 300, y: 46 }), 300, ["vaso"]);
      if (ts >= 1.1 && ts < 2.35) {
        const susto: Record<Nome, Parameters<MotorTurminha["expressar"]>[1]> = {
          ursinho: { pupila: 0.55, sobrAltura: 1, abre: 0.35, suor: 0.8, curva: -0.2 },
          livro: { pupila: 0.6, sobrAltura: 1, abre: 0.3, suor: 0.8, curva: -0.1 },
          caixa: { pupila: 0.55, sobrAltura: 1, abre: 0.5, curva: 0 },
          caneca: { pupila: 0.7, sobrAltura: 0.8, abre: 0.25, torto: 0.6 },
          vaso: { palpebra: 0.7, curva: 0.3 },
        };
        for (const nome of NOMES) m.expressar(nome, susto[nome], 300);
        m.ator("ursinho").extrasEvento = { cobre: 0.7 };
        if (ts < 1.14) m.impulso("caixa", { salto: 160 });
      } else m.ator("ursinho").extrasEvento = {};
      if (ts > 2.9 && ts < 3.0) for (const nome of NOMES) m.expressar(nome, { curva: 0.95, rubor: 0.35, palpebra: 0.3 }, 1400);
    },
  },
  {
    nome: "borboleta", peso: 1, duracao: 7.8,
    iniciar() { this.estado = { tocou: "" }; },
    quadro(m, ts) {
      const x = -24 + ts * 86;
      const y = 112 + 46 * Math.sin(ts * 1.25) + 12 * Math.sin(ts * 4.1);
      m.prop("borboleta", { x, y, opacidade: ts > 7.5 ? 0 : 1 });
      m.prop("borboleta.asas", { x: 0, y: 0, escala: 1, escalaX: 0.25 + 0.75 * Math.abs(Math.sin(ts * 16)), opacidade: 1 });
      todosOlham(m, () => ({ x, y }), 300);
      const s = this.estado!;
      for (const nome of NOMES) {
        const topo = m.topo(nome);
        if (Math.abs(topo.x - x) < 30 && !String(s.tocou).includes(nome)) {
          s.tocou = `${s.tocou},${nome}`;
          m.impulso(nome, { salto: nome === "vaso" ? 30 : 80 });
          m.expressar(nome, { curva: 1, abre: 0.35, rubor: 0.4 }, 1000);
        }
      }
      m.ator("ursinho").extrasEvento = x > 40 && x < 210 ? { alcance: 0.8 } : {};
    },
    encerrar(m) { m.prop("borboleta", { opacidade: 0 }); },
  },
  {
    nome: "vapor", peso: 0.8, duracao: 4.6,
    iniciar() {},
    quadro(m, ts) {
      m.ator("caneca").extrasEvento = { vapor: ts < 4 ? 1 : 0 };
      m.expressar("caneca", { palpebra: 0.45, curva: 0.95, rubor: 0.4, torto: 0.3 }, 300);
      if (ts > 0.8) {
        m.forcarOlhar("vaso", () => m.topo("caneca"), 300);
        m.forcarOlhar("ursinho", () => m.topo("caneca"), 300);
        m.expressar("vaso", { curva: 0.75, palpebra: 0.45 }, 300);
      }
    },
  },
  {
    nome: "cochilo", peso: 0.8, duracao: 6.6,
    iniciar() {},
    quadro(m, ts) {
      const vaso = m.ator("vaso");
      const topo = m.topo("vaso");
      if (ts < 4.8) {
        m.expressar("vaso", { palpebra: Math.min(1, ts / 1.4), curva: 0.3, abre: ts > 2 ? 0.08 : 0 }, 300);
        vaso.inclinacaoEvento = Math.sin(ts * 1.2) * 4;
        m.prop("zzz", { x: topo.x + 34, y: topo.y + 40, opacidade: ts > 1.4 ? 1 : 0 });
        for (let i = 0; i < 3; i++) {
          const fase = (ts * 0.45 + i / 3) % 1;
          m.prop(`z${i}`, { x: fase * 14, y: -fase * 34 - i * 2, opacidade: Math.sin(Math.PI * fase) });
        }
        if (ts > 2.5) {
          m.forcarOlhar("caneca", () => m.rosto("vaso"), 300);
          m.expressar("caneca", { torto: 1, curva: 0.8 }, 300);
        }
      } else {
        vaso.inclinacaoEvento = 0;
        m.prop("zzz", { opacidade: 0 });
        if (ts < 4.85) {
          m.impulso("vaso", { achatar: 5, salto: 60 });
          m.expressar("vaso", { palpebra: 0, sobrAltura: 1, pupila: 0.7, abre: 0.3 }, 1100);
        }
      }
    },
    encerrar(m) { m.prop("zzz", { opacidade: 0 }); },
  },
  {
    nome: "leitura", peso: 0.7, duracao: 5.6,
    iniciar() {},
    quadro(m, ts) {
      const rosto = m.rosto("livro");
      if (ts < 4.2) {
        m.forcarOlhar("livro", () => ({ x: rosto.x - 30, y: rosto.y + 70 }), 300);
        m.expressar("livro", { palpebra: 0.35, sobrancelha: 0.35, curva: 0.2 }, 300);
      } else {
        m.forcarOlhar("livro", () => null, 300);
        m.expressar("livro", { curva: 0.9, rubor: 0.3 }, 300);
        if (ts < 4.25) m.impulso("livro", { salto: 50 });
      }
    },
  },
  {
    nome: "abas", peso: 0.8, duracao: 3.8,
    iniciar() {},
    quadro(m, ts) {
      m.ator("caixa").extrasEvento = ts < 3.2 ? { abaE: -32 * Math.abs(Math.sin(ts * 8)), abaD: -32 * Math.abs(Math.sin(ts * 8 + 0.6)) } : {};
      m.expressar("caixa", { curva: 1, abre: 0.5 }, 300);
      if ((ts > 0.5 && ts < 0.53) || (ts > 1.7 && ts < 1.73)) m.impulso("caixa", { salto: 120 });
      if (ts > 0.6) m.forcarOlhar("livro", () => m.rosto("caixa"), 300);
    },
  },
  {
    nome: "aceno", peso: 0.8, duracao: 3.8,
    iniciar() {},
    quadro(m, ts) {
      m.ator("ursinho").extrasEvento = ts < 3.2 ? { aceno: 1 } : {};
      m.forcarOlhar("ursinho", () => null, 300);
      m.expressar("ursinho", { curva: 1, abre: 0.4, rubor: 0.7 }, 300);
      if (ts > 0.7) m.forcarOlhar("livro", () => m.rosto("ursinho"), 300);
    },
  },
  {
    nome: "cutucada", peso: 0.9, duracao: 4.4,
    iniciar() {},
    quadro(m, ts) {
      const caixa = m.ator("caixa");
      caixa.inclinacaoEvento = ts < 1.1 ? -9 * suave(Math.min(1, ts / 0.6)) : ts < 2.4 ? -3 : 0;
      m.forcarOlhar("caixa", () => (ts < 2.6 ? m.rosto("livro") : { x: 300, y: -20 }), 300);
      if (ts > 0.8 && ts < 0.83) m.impulso("livro", { inclinacao: -70 });
      if (ts > 0.8 && ts < 2.8) {
        m.forcarOlhar("livro", () => m.rosto("caixa"), 300);
        m.expressar("livro", { sobrancelha: 1, curva: -0.2, abre: 0 }, 300);
      }
      if (ts > 0.9 && ts < 2.4) m.expressar("caixa", { curva: 1, abre: 0.5, palpebra: 0.5 }, 300);
      if (ts > 2.6) m.expressar("caixa", { curva: 0.6, torto: 0.4 }, 300);
      if (ts > 2.9) m.expressar("livro", { palpebra: 0.5, curva: 0.1 }, 300);
    },
  },
  {
    nome: "abraco", peso: 0.8, duracao: 4.6,
    iniciar() {},
    quadro(m, ts) {
      const ursinho = m.ator("ursinho");
      const k = ts < 3.6 ? suave(Math.min(1, ts / 0.8)) : 0;
      ursinho.inclinacaoEvento = 10 * k;
      m.ator("livro").inclinacaoEvento = -4 * k;
      ursinho.extrasEvento = { cima: 0.35 * k };
      if (ts > 0.6 && ts < 3.6) {
        m.expressar("ursinho", { curva: 1, rubor: 1, palpebra: 0.45 }, 300);
        m.expressar("livro", { curva: 0.9, rubor: 0.9, palpebra: 0.35 }, 300);
        m.forcarOlhar("ursinho", () => m.rosto("livro"), 300);
        m.forcarOlhar("livro", () => m.rosto("ursinho"), 300);
      }
      if (ts > 1 && ts < 1.03) m.coracao(165, 190);
      if (ts > 1.8 && ts < 1.83) m.coracao(178, 176);
    },
  },
  {
    nome: "olhares", peso: 1, duracao: 3.8,
    iniciar() {
      const par = VIZINHOS[Math.floor(Math.random() * VIZINHOS.length)];
      this.estado = { a: par[0], b: par[1] };
    },
    quadro(m, ts) {
      const a = this.estado!.a as Nome;
      const b = this.estado!.b as Nome;
      if (ts < 1.7) {
        m.forcarOlhar(a, () => m.rosto(b), 300);
        m.forcarOlhar(b, () => m.rosto(a), 300);
        if (ts > 0.5) { m.expressar(a, { curva: 0.95 }, 300); m.expressar(b, { curva: 0.95 }, 300); }
      } else if (ts < 3) {
        m.forcarOlhar(a, () => ({ x: m.topo(a).x - 80, y: -20 }), 300);
        m.forcarOlhar(b, () => ({ x: m.topo(b).x + 80, y: -20 }), 300);
        m.expressar(a, { rubor: 0.75, palpebra: 0.4, curva: 0.8 }, 300);
        m.expressar(b, { rubor: 0.75, palpebra: 0.4, curva: 0.8 }, 300);
      }
    },
  },
  {
    nome: "bocejo", peso: 0.6, duracao: 4.8,
    iniciar() {},
    quadro(m, ts) {
      if (ts > 0.2 && ts < 1.7) {
        m.expressar("vaso", { abre: 1, curva: 0.1, palpebra: 0.75 }, 300);
        m.ator("vaso").inclinacaoEvento = -3;
      } else m.ator("vaso").inclinacaoEvento = 0;
      if (ts > 1.6) m.forcarOlhar("caneca", () => m.rosto("vaso"), 300);
      if (ts > 2 && ts < 3.3) m.expressar("caneca", { abre: 0.9, curva: 0.1, palpebra: 0.65, torto: 0 }, 300);
      if (ts > 0.4 && ts < 3.4) m.forcarOlhar("caixa", () => (ts < 1.9 ? m.rosto("vaso") : m.rosto("caneca")), 300);
    },
  },
];
