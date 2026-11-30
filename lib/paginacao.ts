/** Número da página vindo da URL: só inteiros positivos; qualquer outro valor vira 1. */
export function lerPagina(valor: unknown): number {
  if (typeof valor !== "string" || !/^\d+$/.test(valor)) return 1;
  const pagina = Number(valor);
  return Number.isSafeInteger(pagina) && pagina > 0 ? pagina : 1;
}
