import type { ReactNode } from "react";

// Desenho estático da turminha. Toda peça animada leva data-p; o motor só altera atributos.
// Coordenadas locais com origem na base de cada personagem (y negativo para cima).

export const LARGURA = 600;
export const ALTURA = 400;
export const TINTA = "#172554";

export type Nome = "livro" | "vaso" | "ursinho" | "caixa" | "caneca";

export type Timidez = "vaivem" | "espiadinha" | "travessa" | "zen" | "cobreOlhos";

export type Personalidade = {
  rapidezOlhar: number;
  trocaOlhar: [number, number];
  piscada: [number, number];
  sonolencia: number;
  energia: number;
  timidez: Timidez;
  inquieto: number;
};

export type Personagem = {
  nome: Nome;
  x: number;
  base: number;
  escala: number;
  largura: number;
  altura: number;
  rosto: { x: number; y: number; distancia: number; raio: number; boca: number; larguraBoca: number };
  sombra: number;
  contorno?: boolean;
  personalidade: Personalidade;
  corpo: ReactNode;
};

// Ordem de desenho = profundidade: os de trás primeiro.
export const PERSONAGENS: Personagem[] = [
  {
    nome: "livro",
    x: 205, base: 298, escala: 0.9, largura: 90, altura: 190, sombra: 48,
    rosto: { x: 6, y: -128, distancia: 13, raio: 9.5, boca: 26, larguraBoca: 1 },
    // Estudioso e tímido: olhar lento, pisca devagar, se esconde rápido.
    personalidade: { rapidezOlhar: 3.6, trocaOlhar: [1800, 3600], piscada: [3200, 6200], sonolencia: 0.12, energia: 0.6, timidez: "espiadinha", inquieto: 0.15 },
    corpo: (
      <>
        <rect x="-45" y="-190" width="90" height="190" rx="10" fill="#2563eb" />
        <rect x="-45" y="-190" width="18" height="190" rx="8" fill="#1d4ed8" />
        <rect x="37" y="-182" width="6" height="174" rx="3" fill="#dbeafe" />
        <rect x="-17" y="-48" width="44" height="9" rx="4.5" fill="#93c5fd" />
        <rect x="-11" y="-32" width="32" height="6" rx="3" fill="#93c5fd" opacity="0.6" />
      </>
    ),
  },
  {
    nome: "vaso",
    x: 498, base: 292, escala: 0.88, largura: 80, altura: 150, sombra: 40,
    rosto: { x: 0, y: -30, distancia: 12, raio: 7.5, boca: 15, larguraBoca: 0.8 },
    // Calmo e sonolento: pálpebras pesadas, olhar preguiçoso, nunca entra em pânico.
    personalidade: { rapidezOlhar: 2.6, trocaOlhar: [2600, 5200], piscada: [4200, 8200], sonolencia: 0.38, energia: 0.45, timidez: "zen", inquieto: 0.05 },
    corpo: (
      <>
        <polygon points="-34,-56 34,-56 26,0 -26,0" fill="#ea580c" />
        <rect x="-40" y="-68" width="80" height="14" rx="5" fill="#f97316" />
        {/* Folhas na frente do vaso: quando ele fica tímido, elas cobrem o rosto. */}
        <g data-p="vaso.folhaM"><ellipse cx="0" cy="-104" rx="10" ry="36" fill="#34d399" /></g>
        <g data-p="vaso.folhaE"><ellipse cx="0" cy="-100" rx="11" ry="32" fill="#10b981" /></g>
        <g data-p="vaso.folhaD"><ellipse cx="0" cy="-100" rx="11" ry="32" fill="#059669" /></g>
      </>
    ),
  },
  {
    nome: "ursinho",
    x: 118, base: 362, escala: 0.94, largura: 96, altura: 172, sombra: 46,
    rosto: { x: 0, y: -126, distancia: 15, raio: 8, boca: 30, larguraBoca: 0.85 },
    // Carinhoso e medroso: sorri fácil, cora, tapa os olhos com as patas.
    personalidade: { rapidezOlhar: 5.2, trocaOlhar: [1300, 2800], piscada: [2600, 5200], sonolencia: 0.05, energia: 0.9, timidez: "cobreOlhos", inquieto: 0.25 },
    corpo: (
      <>
        <ellipse cx="-20" cy="-6" rx="16" ry="9" fill="#a16207" />
        <ellipse cx="20" cy="-6" rx="16" ry="9" fill="#a16207" />
        <ellipse cx="0" cy="-50" rx="44" ry="46" fill="#c08457" />
        <ellipse cx="0" cy="-44" rx="26" ry="28" fill="#e7c4a0" />
        <circle cx="-31" cy="-152" r="14" fill="#c08457" />
        <circle cx="31" cy="-152" r="14" fill="#c08457" />
        <circle cx="-31" cy="-152" r="7" fill="#e7c4a0" />
        <circle cx="31" cy="-152" r="7" fill="#e7c4a0" />
        <circle cx="0" cy="-118" r="42" fill="#c08457" />
        <ellipse cx="0" cy="-102" rx="17" ry="12" fill="#e7c4a0" />
        <ellipse cx="0" cy="-108" rx="5" ry="3.6" fill="#3b2414" />
      </>
    ),
  },
  {
    nome: "caixa",
    x: 300, base: 350, escala: 1, largura: 150, altura: 140, sombra: 84,
    rosto: { x: 0, y: -60, distancia: 18, raio: 10, boca: 26, larguraBoca: 1.15 },
    // Curiosa e agitada: olhar rápido, pula por qualquer coisa, olha para trás e para frente.
    personalidade: { rapidezOlhar: 9, trocaOlhar: [700, 1700], piscada: [2200, 4600], sonolencia: 0, energia: 1.25, timidez: "vaivem", inquieto: 0.55 },
    corpo: (
      <>
        <g data-p="caixa.abaE"><polygon points="0,0 -23,-28 49,-20 67,0" fill="#fbbf24" /></g>
        <g data-p="caixa.abaD"><polygon points="0,0 23,-28 -49,-20 -67,0" fill="#fbbf24" /></g>
        <rect x="-75" y="-112" width="150" height="112" rx="6" fill="#fcd34d" />
        <rect x="-7" y="-112" width="14" height="40" fill="#f59e0b" opacity="0.55" />
      </>
    ),
  },
  {
    nome: "caneca",
    x: 440, base: 364, escala: 0.94, largura: 80, altura: 98, sombra: 52, contorno: true,
    rosto: { x: 0, y: -60, distancia: 14, raio: 9, boca: 22, larguraBoca: 0.9 },
    // Espertinha e travessa: sorriso de canto, espia quando não devia.
    personalidade: { rapidezOlhar: 6.5, trocaOlhar: [1000, 2400], piscada: [2800, 5600], sonolencia: 0.08, energia: 0.8, timidez: "travessa", inquieto: 0.3 },
    corpo: (
      <>
        <path d="M38 -76 h8 a22 22 0 0 1 0 44 h-8" fill="none" stroke="#e2e8f0" strokeWidth="12" />
        <rect x="-40" y="-98" width="80" height="98" rx="16" fill="#f8fafc" />
        <rect x="-40" y="-98" width="80" height="10" rx="5" fill="#e2e8f0" />
        <path d="M0 -10 c-9 -6 -13 -10 -13 -15 a6 6 0 0 1 13 -2 a6 6 0 0 1 13 2 c0 5 -4 9 -13 15z" fill="#ef4444" />
        <g data-p="caneca.vapor" opacity="0">
          {[-14, 0, 14].map((x, i) => (
            <path key={x} data-p={`caneca.fio${i}`} d={`M${x} -108 q-6 -9 0 -18 q6 -9 0 -18`} fill="none" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
          ))}
        </g>
      </>
    ),
  },
];

function Rosto({ p }: { p: Personagem }) {
  const { distancia, raio, boca } = p.rosto;
  const n = p.nome;
  return (
    <g data-p={`${n}.rosto`}>
      {[-1, 1].map(lado => {
        const lateral = lado === -1 ? "E" : "D";
        return (
          <g key={lado}>
            <path data-p={`${n}.sobr${lateral}`} d="" stroke={TINTA} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <g data-p={`${n}.olho${lateral}`} transform={`translate(${lado * distancia} 0)`}>
              <circle r={raio} fill="#fff" stroke={p.contorno ? "#cbd5e1" : "rgb(15 23 42 / 0.15)"} strokeWidth="1.5" />
              <g data-p={`${n}.pupila${lateral}`}>
                <circle r={raio * 0.5} fill={TINTA} />
                <circle cx={-raio * 0.17} cy={-raio * 0.2} r={raio * 0.15} fill="#fff" />
              </g>
            </g>
            <ellipse data-p={`${n}.bochecha${lateral}`} cx={lado * (distancia + 6)} cy={raio + 5} rx="6" ry="3.4" fill="#f472b6" opacity="0" />
          </g>
        );
      })}
      <path data-p={`${n}.boca`} transform={`translate(0 ${boca})`} d="" stroke={TINTA} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path data-p={`${n}.suor`} d="M0 0 q6 9 0 13 q-6 -4 0 -13z" fill="#7dd3fc" opacity="0" />
    </g>
  );
}

function Bracos() {
  return (
    <>
      <g data-p="ursinho.bracoE"><ellipse rx="13" ry="24" fill="#b07448" /></g>
      <g data-p="ursinho.bracoD"><ellipse rx="13" ry="24" fill="#b07448" /></g>
    </>
  );
}

export function Cena() {
  return (
    <>
      <defs>
        {/* Escuridão sem bordas: forte no centro da cena e some antes de chegar às beiradas. */}
        <radialGradient id="turminha-escuro" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor="#020617" stopOpacity="1" />
          <stop offset="0.55" stopColor="#020617" stopOpacity="0.85" />
          <stop offset="1" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="turminha-halo">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Lâmpada pendurada: cenário e palco do evento de luz piscando */}
      <g data-p="lampada" data-n="lampada" style={{ cursor: "pointer" }}>
        <line x1="300" y1="-20" x2="300" y2="30" stroke="#64748b" strokeWidth="2" />
        <circle data-p="lampada.halo" cx="300" cy="46" r="70" fill="url(#turminha-halo)" />
        <rect x="292" y="28" width="16" height="10" rx="2" fill="#475569" />
        <circle data-p="lampada.bulbo" cx="300" cy="46" r="11" fill="#fde68a" />
      </g>

      {PERSONAGENS.map(p => (
        <g key={p.nome}>
          <ellipse data-p={`${p.nome}.sombra`} cx={p.x} cy={p.base + 3} rx={p.sombra * p.escala} ry={7 * p.escala} fill="#020617" opacity="0.32" />
          <g data-p={`${p.nome}.raiz`} data-n={p.nome} transform={`translate(${p.x} ${p.base}) scale(${p.escala})`} style={{ cursor: "pointer" }}>
            {p.corpo}
            <g data-p={`${p.nome}.cabeca`} transform={`translate(${p.rosto.x} ${p.rosto.y})`}>
              <Rosto p={p} />
            </g>
            {p.nome === "ursinho" && <Bracos />}
          </g>
        </g>
      ))}

      {/* Acontecimentos */}
      <g data-p="pacote" data-n="pacote" opacity="0" style={{ cursor: "pointer" }}>
        <rect x="-20" y="-28" width="40" height="28" rx="3" fill="#d6a76b" />
        <rect x="-4" y="-28" width="8" height="28" fill="#b9874d" />
        <rect x="6" y="-20" width="11" height="8" rx="1.5" fill="#fff" opacity="0.85" />
      </g>
      <g data-p="passaro" data-n="passaro" opacity="0" style={{ cursor: "pointer" }}>
        <ellipse cx="0" cy="0" rx="13" ry="10" fill="#38bdf8" />
        <circle cx="10" cy="-8" r="7.5" fill="#38bdf8" />
        <polygon points="17,-9 25,-7 17,-5" fill="#f59e0b" />
        <circle cx="12" cy="-10" r="1.8" fill={TINTA} />
        <g data-p="passaro.asa"><ellipse cx="-3" cy="-4" rx="10" ry="5.5" fill="#0ea5e9" /></g>
        <line x1="-2" y1="9" x2="-2" y2="14" stroke="#f59e0b" strokeWidth="2" />
        <line x1="4" y1="9" x2="4" y2="14" stroke="#f59e0b" strokeWidth="2" />
      </g>
      <g data-p="borboleta" opacity="0">
        <g data-p="borboleta.asas">
          <ellipse cx="-7" cy="-3" rx="8" ry="10" fill="#f472b6" />
          <ellipse cx="7" cy="-3" rx="8" ry="10" fill="#fcd34d" />
        </g>
        <ellipse cx="0" cy="0" rx="1.8" ry="7" fill={TINTA} />
      </g>
      <g data-p="zzz" opacity="0" fill="#bfdbfe" fontWeight="800" fontFamily="inherit">
        <text data-p="z0" fontSize="14">z</text>
        <text data-p="z1" fontSize="18">z</text>
        <text data-p="z2" fontSize="22">Z</text>
      </g>
      {[0, 1, 2, 3].map(i => (
        <path key={i} data-p={`coracao${i}`} d="M0 6 c-7 -5 -10 -8 -10 -12 a5 5 0 0 1 10 -1 a5 5 0 0 1 10 1 c0 4 -3 7 -10 12z" fill="#f472b6" opacity="0" />
      ))}
      {[0, 1, 2, 3, 4, 5].map(i => (
        <path key={i} data-p={`estrela${i}`} d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#fde68a" opacity="0" />
      ))}
      {Array.from({ length: 42 }, (_, i) => (
        <rect key={i} data-p={`confete${i}`} x="-3" y="-5" width="6" height="10" rx="1.5" fill={["#fcd34d", "#f59e0b", "#60a5fa", "#34d399", "#f472b6", "#ffffff"][i % 6]} opacity="0" />
      ))}
      <ellipse data-p="escuro" cx={LARGURA / 2} cy={ALTURA * 0.55} rx={LARGURA * 0.75} ry={ALTURA * 0.85} fill="url(#turminha-escuro)" opacity="0" pointerEvents="none" />
    </>
  );
}
