import type { ApiResposta } from "@/types/api";
import { cabecalhoVisitante } from "@/lib/ip-visitante";

export const API_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL;

export class ErroApi extends Error {
  readonly status: number;

  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.name = "ErroApi";
    this.status = status;
  }
}

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type OpcoesFetch = {
  metodo?: Metodo;
  params?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  signal?: AbortSignal;
  // Token Bearer da sessão (ver lib/auth-server.ts)
  token?: string;
  // Segundos de cache compartilhado entre visitantes, só para dados públicos (sem token).
  revalidar?: number;
};

export async function fetchApi<T>(
  caminho: string,
  { metodo = "GET", params, body, signal, token, revalidar }: OpcoesFetch = {},
): Promise<T> {
  if (!API_URL) {
    throw new Error("Defina NEXT_PUBLIC_API_URL no arquivo .env.local.");
  }

  const url = new URL(caminho, `${API_URL.replace(/\/$/, "")}/`);
  for (const [chave, valor] of Object.entries(params ?? {})) {
    if (valor !== undefined) url.searchParams.set(chave, String(valor));
  }

  // Resposta em cache é a mesma para todos: não leva IP de visitante na chave.
  const emCache = revalidar !== undefined && !token;
  const resposta = await fetch(url, {
    method: metodo,
    ...(token ? { cache: "no-store" as const } : {}),
    ...(emCache ? { next: { revalidate: revalidar } } : {}),
    signal,
    headers: {
      ...(emCache ? {} : await cabecalhoVisitante()),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (resposta.status === 204) return undefined as T;

  const json = (await resposta.json()) as ApiResposta<T>;

  if (!resposta.ok) {
    const motivo =
      json.errors
        ?.map((erro) => (typeof erro === "string" ? erro : erro.message))
        .filter(Boolean)
        .join(" ") ||
      json.message ||
      `A API respondeu com status ${resposta.status}.`;

    throw new ErroApi(motivo, resposta.status);
  }

  return json.data;
}
