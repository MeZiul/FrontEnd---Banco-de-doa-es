"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import estilos from "./turminha.module.css";

type Humor = "tranquilo" | "atento" | "timido" | "espiando" | "ansioso" | "triste";

const LARGURA = 560;
const ALTURA = 340;
const TINTA = "#172554";

// Campos cujo conteúdo a turminha não pode ver.
const SENSIVEIS = new Set(["password", "confirm-password", "cpf"]);

type Personagem = {
  nome: string;
  cx: number;
  olhosY: number;
  distancia: number;
  bocaY: number;
  gota: [number, number];
  espia?: boolean;
  corpo: ReactNode;
  sombra: [number, number];
};

const TURMINHA: Personagem[] = [
  {
    nome: "livro",
    cx: 116,
    olhosY: 180,
    distancia: 13,
    bocaY: 204,
    gota: [150, 150],
    sombra: [116, 58],
    corpo: (
      <>
        <rect x="70" y="120" width="92" height="200" rx="10" fill="#2563eb" />
        <rect x="70" y="120" width="18" height="200" rx="8" fill="#1d4ed8" />
        <rect x="154" y="128" width="6" height="184" rx="3" fill="#dbeafe" />
        <rect x="98" y="268" width="44" height="9" rx="4.5" fill="#93c5fd" />
        <rect x="104" y="284" width="32" height="6" rx="3" fill="#93c5fd" opacity="0.6" />
      </>
    ),
  },
  {
    nome: "caixa",
    cx: 257,
    olhosY: 252,
    distancia: 18,
    bocaY: 278,
    gota: [318, 222],
    sombra: [257, 86],
    corpo: (
      <>
        <polygon points="182,205 158,176 230,184 250,205" fill="#fbbf24" />
        <polygon points="332,205 356,176 284,184 264,205" fill="#fbbf24" />
        <rect x="182" y="205" width="150" height="115" rx="6" fill="#fcd34d" />
        <rect x="250" y="205" width="14" height="44" fill="#f59e0b" opacity="0.55" />
      </>
    ),
  },
  {
    nome: "caneca",
    cx: 392,
    olhosY: 258,
    distancia: 14,
    bocaY: 280,
    gota: [424, 232],
    espia: true,
    sombra: [398, 56],
    corpo: (
      <>
        <path d="M430 246 h8 a22 22 0 0 1 0 44 h-8" fill="none" stroke="#e2e8f0" strokeWidth="12" />
        <rect x="352" y="222" width="80" height="98" rx="16" fill="#f8fafc" />
        <rect x="352" y="222" width="80" height="10" rx="5" fill="#e2e8f0" />
        <path d="M392 312 c-9 -6 -13 -10 -13 -15 a6 6 0 0 1 13 -2 a6 6 0 0 1 13 2 c0 5 -4 9 -13 15z" fill="#ef4444" />
      </>
    ),
  },
  {
    nome: "vaso",
    cx: 504,
    olhosY: 290,
    distancia: 12,
    bocaY: 306,
    gota: [534, 270],
    sombra: [504, 44],
    corpo: (
      <>
        <ellipse cx="486" cy="224" rx="12" ry="30" fill="#10b981" transform="rotate(-24 486 224)" />
        <ellipse cx="522" cy="224" rx="12" ry="30" fill="#059669" transform="rotate(24 522 224)" />
        <ellipse cx="504" cy="214" rx="11" ry="34" fill="#34d399" />
        <polygon points="470,264 538,264 530,320 478,320" fill="#ea580c" />
        <rect x="464" y="254" width="80" height="14" rx="5" fill="#f97316" />
      </>
    ),
  },
];

function boca(humor: Humor, cx: number, y: number) {
  switch (humor) {
    case "atento": return `M${cx - 3} ${y + 1} Q${cx} ${y + 7} ${cx + 3} ${y + 1} Q${cx} ${y - 4} ${cx - 3} ${y + 1}`;
    case "ansioso": return `M${cx - 6} ${y + 2} Q${cx} ${y + 2} ${cx + 6} ${y + 2}`;
    case "triste": return `M${cx - 7} ${y + 5} Q${cx} ${y - 3} ${cx + 7} ${y + 5}`;
    case "timido": return `M${cx - 8} ${y + 2} q2 -3 4 0 t4 0 t4 0 t4 0`;
    case "espiando": return `M${cx - 6} ${y + 1} Q${cx + 2} ${y + 6} ${cx + 7} ${y - 1}`;
    default: return `M${cx - 7} ${y} Q${cx} ${y + 7} ${cx + 7} ${y}`;
  }
}

function campoSensivel(elemento: Element | null): HTMLInputElement | null {
  if (!elemento) return null;
  // O botão de mostrar a senha divide o contêiner com o campo.
  const campo = elemento instanceof HTMLInputElement ? elemento : elemento.closest("div")?.querySelector("input") ?? null;
  if (!campo) return null;
  return SENSIVEIS.has(campo.id) || campo.type === "password" ? campo : null;
}

function humorDoFoco(elemento: Element | null): Humor {
  const sensivel = campoSensivel(elemento);
  if (sensivel && (elemento === sensivel || elemento?.getAttribute("aria-pressed") !== null)) {
    return sensivel.type === "text" && sensivel.id !== "cpf" ? "espiando" : "timido";
  }
  if (elemento instanceof HTMLInputElement || elemento instanceof HTMLSelectElement || elemento instanceof HTMLTextAreaElement) return "atento";
  return "tranquilo";
}

// Objetos doados que acompanham o formulário: olham o mouse e o campo em foco,
// viram de costas nos dados sensíveis e reagem ao envio. Nunca leem o que é digitado.
export function Turminha({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const pupilas = useRef<(SVGCircleElement | null)[]>([]);
  const [humor, setHumor] = useState<Humor>("tranquilo");
  const [pulos, setPulos] = useState(0);

  useEffect(() => {
    let quadro = 0;
    let ultimoMovimento = 0;
    let retorno: number | undefined;
    // Ansioso e triste duram um tempo mesmo que o foco mude (o envio desabilita os campos).
    let travadoAte = 0;
    const focoAtual = () => document.activeElement;

    function mirar(x: number, y: number) {
      const caixa = svg.current?.getBoundingClientRect();
      if (!caixa || caixa.width === 0) return;
      const escala = caixa.width / LARGURA;
      for (const pupila of pupilas.current) {
        if (!pupila) continue;
        const ex = caixa.left + Number(pupila.dataset.cx) * escala;
        const ey = caixa.top + Number(pupila.dataset.cy) * escala;
        const dx = x - ex;
        const dy = y - ey;
        const distancia = Math.hypot(dx, dy) || 1;
        const alcance = Math.min(distancia / 140, 1) * 4.2;
        pupila.style.transform = `translate(${(dx / distancia) * alcance}px, ${(dy / distancia) * alcance}px)`;
      }
    }

    function mirarElemento(elemento: Element) {
      const r = elemento.getBoundingClientRect();
      mirar(r.left + Math.min(r.width, 160) / 2, r.top + r.height / 2);
    }

    function avaliar(forcar = false) {
      if (!forcar && performance.now() < travadoAte) return;
      const elemento = focoAtual();
      const novo = humorDoFoco(elemento);
      setHumor(novo);
      if (novo === "atento" && elemento) mirarElemento(elemento);
    }

    function aoMover(evento: PointerEvent) {
      ultimoMovimento = performance.now();
      if (humorDoFoco(focoAtual()) === "atento") return;
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => mirar(evento.clientX, evento.clientY));
    }

    function aoDigitar(evento: Event) {
      const alvo = evento.target as Element;
      if (campoSensivel(alvo)) return avaliar();
      setPulos(n => n + 1);
      mirarElemento(alvo);
    }

    function aoEnviar() {
      setHumor("ansioso");
      travadoAte = performance.now() + 6000;
      window.clearTimeout(retorno);
      retorno = window.setTimeout(() => avaliar(true), 6000);
    }

    // Erros dos formulários aparecem como role="alert".
    const observador = new MutationObserver(registros => {
      const erro = registros.some(registro => [...registro.addedNodes].some(no =>
        no instanceof HTMLElement && (no.matches("[role=alert]") || no.querySelector("[role=alert]")) && no.textContent?.trim()));
      if (!erro) return;
      setHumor("triste");
      travadoAte = performance.now() + 4500;
      window.clearTimeout(retorno);
      retorno = window.setTimeout(() => avaliar(true), 4500);
    });
    observador.observe(document.body, { childList: true, subtree: true });

    // Parados por um tempo, eles olham em volta.
    const curiosidade = window.setInterval(() => {
      if (performance.now() - ultimoMovimento < 4000 || humorDoFoco(focoAtual()) !== "tranquilo") return;
      const caixa = svg.current?.getBoundingClientRect();
      if (caixa) mirar(caixa.left + Math.random() * caixa.width, caixa.top - 80 + Math.random() * (caixa.height + 160));
    }, 2600);

    const aoFocar = () => requestAnimationFrame(() => avaliar());
    window.addEventListener("pointermove", aoMover, { passive: true });
    document.addEventListener("focusin", aoFocar);
    document.addEventListener("focusout", aoFocar);
    document.addEventListener("click", aoFocar);
    document.addEventListener("input", aoDigitar);
    document.addEventListener("submit", aoEnviar);
    return () => {
      cancelAnimationFrame(quadro);
      window.clearTimeout(retorno);
      window.clearInterval(curiosidade);
      observador.disconnect();
      window.removeEventListener("pointermove", aoMover);
      document.removeEventListener("focusin", aoFocar);
      document.removeEventListener("focusout", aoFocar);
      document.removeEventListener("click", aoFocar);
      document.removeEventListener("input", aoDigitar);
      document.removeEventListener("submit", aoEnviar);
    };
  }, []);

  const deCostas = humor === "timido" || humor === "espiando";

  return (
    <svg ref={svg} viewBox={`0 0 ${LARGURA} ${ALTURA}`} className={cn(estilos.palco, "h-auto w-full", className)} aria-hidden="true" focusable="false">
      {TURMINHA.map((personagem, indice) => {
        const atraso = { "--atraso": `${indice * 70}ms`, "--piscada": `${indice * 1300}ms` } as CSSProperties;
        const espiando = humor === "espiando" && personagem.espia;
        const rostoHumor: Humor = espiando ? "espiando" : humor === "espiando" ? "timido" : humor;
        return (
          <g key={personagem.nome}>
            <ellipse cx={personagem.sombra[0]} cy="324" rx={personagem.sombra[1]} ry="7" fill="#020617" opacity="0.35" />
            <g
              style={atraso}
              className={cn(
                estilos.personagem,
                deCostas && estilos.aflito,
                humor === "ansioso" && estilos.ansioso,
                humor === "triste" && estilos.triste,
              )}
            >
              <g key={humor === "atento" ? pulos : "parado"} style={atraso} className={cn(estilos.personagem, humor === "atento" && pulos > 0 && estilos.pulo)}>
                <g style={atraso} className={cn(estilos.personagem, estilos.respira)}>
                  {personagem.corpo}
                  <g className={cn(estilos.rosto, deCostas && (espiando ? estilos.espiando : estilos.virado))}>
                    {[-1, 1].map(lado => {
                      const cx = personagem.cx + lado * personagem.distancia;
                      const fechado = espiando ? lado === -1 : deCostas;
                      return (
                        <g key={lado} style={atraso} className={cn(estilos.olho, fechado && estilos.olhoFechado)}>
                          <circle cx={cx} cy={personagem.olhosY} r="9" fill="#fff" stroke="rgb(15 23 42 / 0.18)" strokeWidth="1.5" />
                          <circle
                            ref={elemento => { pupilas.current[indice * 2 + (lado === -1 ? 0 : 1)] = elemento; }}
                            data-cx={cx}
                            data-cy={personagem.olhosY}
                            cx={cx}
                            cy={personagem.olhosY + (humor === "triste" ? 2.5 : 0)}
                            r={humor === "ansioso" ? 3.6 : 4.6}
                            fill={TINTA}
                            className={estilos.pupila}
                          />
                        </g>
                      );
                    })}
                    <path
                      d={boca(rostoHumor, personagem.cx, personagem.bocaY)}
                      fill={rostoHumor === "atento" ? TINTA : "none"}
                      stroke={TINTA}
                      strokeWidth="3"
                      strokeLinecap="round"
                      className={estilos.boca}
                    />
                  </g>
                  <path
                    d={`M${personagem.gota[0]} ${personagem.gota[1]} q7 11 0 15 q-7 -4 0 -15z`}
                    fill="#7dd3fc"
                    className={cn(estilos.gota, deCostas && estilos.gotaVisivel)}
                  />
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
