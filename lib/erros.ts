/** Status HTTP de um erro vindo da API ou do Better Auth, quando ele tiver um. */
export function statusDoErro(erro: unknown): number | undefined {
  if (!erro || typeof erro !== "object" || !("status" in erro)) return undefined;
  return typeof erro.status === "number" ? erro.status : undefined;
}
