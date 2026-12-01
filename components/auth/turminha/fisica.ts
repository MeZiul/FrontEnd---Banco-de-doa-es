// Física pura da turminha: sem DOM, para poder testar e manter as transições suaves.

export type Mola = { valor: number; velocidade: number };

// Mola amortecida (Euler semi-implícito). Dá balanço natural a inclinação, saltos e achatamento.
export function passoMola(mola: Mola, alvo: number, dt: number, rigidez: number, amortecimento: number): void {
  const passo = Math.min(dt, 1 / 30);
  mola.velocidade += ((alvo - mola.valor) * rigidez - mola.velocidade * amortecimento) * passo;
  mola.valor += mola.velocidade * passo;
}

// Aproximação exponencial: independe da taxa de quadros e nunca salta.
export function aproximar(atual: number, alvo: number, dt: number, rapidez: number): number {
  return atual + (alvo - atual) * (1 - Math.exp(-dt * rapidez));
}

export function sortear(minimo: number, maximo: number, aleatorio: () => number = Math.random): number {
  return minimo + (maximo - minimo) * aleatorio();
}

export function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(maximo, Math.max(minimo, valor));
}

export function escolherPorPeso<T>(opcoes: { peso: number; item: T }[], aleatorio: () => number = Math.random): T {
  const total = opcoes.reduce((soma, opcao) => soma + Math.max(0, opcao.peso), 0);
  let sorteio = aleatorio() * total;
  for (const opcao of opcoes) {
    sorteio -= Math.max(0, opcao.peso);
    if (sorteio < 0) return opcao.item;
  }
  return opcoes[opcoes.length - 1].item;
}

export type Reacao = {
  zona: "lado" | "topo" | "base" | "meio";
  impulsoInclinacao: number;
  impulsoSalto: number;
  impulsoAchatar: number;
};

// Reação a um clique no corpo. u: -1 (esquerda) a 1 (direita); v: -1 (topo) a 1 (base).
// Empurrar de lado inclina para o lado oposto; no topo achata; na base dá um pulinho.
export function reacaoAoClique(u: number, v: number, forca = 1): Reacao {
  const x = limitar(u, -1, 1);
  const y = limitar(v, -1, 1);
  const lateral = Math.abs(x);
  const zona = y < -0.45 ? "topo" : y > 0.5 ? "base" : lateral > 0.45 ? "lado" : "meio";
  return {
    zona,
    // Quanto mais alto o toque, maior a alavanca para inclinar.
    impulsoInclinacao: -x * (90 + 70 * (1 - y) / 2) * forca,
    impulsoSalto: zona === "base" ? (140 + 90 * y) * forca : zona === "meio" ? 50 * forca : 0,
    impulsoAchatar: zona === "topo" ? (1.6 + 0.8 * -y) * forca : zona === "meio" ? 0.5 * forca : 0,
  };
}

// Deslocamento da pupila em direção a um alvo, com alcance máximo e zona morta perto do olho.
export function olharPara(dx: number, dy: number, alcance: number): { x: number; y: number } {
  const distancia = Math.hypot(dx, dy);
  if (distancia < 0.0001) return { x: 0, y: 0 };
  const intensidade = Math.min(distancia / 120, 1) * alcance;
  return { x: (dx / distancia) * intensidade, y: (dy / distancia) * intensidade };
}
