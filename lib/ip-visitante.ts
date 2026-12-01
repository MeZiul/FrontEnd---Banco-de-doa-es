// IP do visitante gravado pelo proxy de TLS (deployment/tls-proxy.mjs). A API só confia
// nele quando a conexão vem do servidor do front (TRUST_PROXY_IPS), então não dá para forjar.
// Fora de uma requisição (build, revalidação) não há visitante: devolve cabeçalho vazio.
export async function cabecalhoVisitante(): Promise<Record<string, string>> {
  try {
    const { headers } = await import("next/headers");
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
    return ip ? { "X-Forwarded-For": ip } : {};
  } catch {
    return {};
  }
}
