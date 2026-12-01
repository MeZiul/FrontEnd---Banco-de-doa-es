import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";

const AUTH_BASE_PATH = "/api/auth";
const AUTH_TIMEOUT_MS = 10_000;

// IP do visitante (gravado pelo proxy de TLS) para os limites da API contarem por pessoa.
// Mesma lógica de lib/ip-visitante.ts; fica aqui porque este módulo roda direto no Node nos testes.
async function cabecalhoVisitante(): Promise<Record<string, string>> {
  try {
    const { headers } = await import("next/headers");
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
    return ip ? { "X-Forwarded-For": ip } : {};
  } catch {
    return {};
  }
}

async function criarClienteAuthNativo() {
  const publicURL = process.env.NEXT_PUBLIC_API_URL;
  if (!publicURL)
    throw new Error("Defina NEXT_PUBLIC_API_URL para conectar à API.");
  const baseURL = process.env.API_INTERNAL_URL || publicURL;

  return createAuthClient({
    baseURL,
    basePath: AUTH_BASE_PATH,
    disableDefaultFetchPlugins: true,
    fetchOptions: {
      credentials: "omit",
      retry: 0,
      // Chamadas das Server Actions precisam de Origin para o CSRF em produção.
      headers: { Origin: new URL(publicURL).origin, ...(await cabecalhoVisitante()) },
    },
    plugins: [
      inferAdditionalFields({
        user: {
          cpf: { type: "string" },
          telefone: { type: "string" },
          cidade: { type: "string" },
          uf: { type: "string" },
        },
      }),
    ],
  });
}

export async function autenticarComEmail(
  email: string,
  password: string,
  rememberMe: boolean,
) {
  return (await criarClienteAuthNativo()).signIn.email({
    email,
    password,
    rememberMe,
    fetchOptions: { signal: AbortSignal.timeout(AUTH_TIMEOUT_MS) },
  });
}

export async function cadastrarComEmail(dados: {
  name: string;
  email: string;
  password: string;
  cpf: string;
  telefone: string;
  cidade: string;
  uf: string;
}) {
  return (await criarClienteAuthNativo()).signUp.email({
    ...dados,
    fetchOptions: { signal: AbortSignal.timeout(AUTH_TIMEOUT_MS) },
  });
}

export async function solicitarRedefinicaoDeSenha(
  email: string,
  redirectTo: string,
) {
  return (await criarClienteAuthNativo()).requestPasswordReset({
    email,
    redirectTo,
    fetchOptions: { signal: AbortSignal.timeout(AUTH_TIMEOUT_MS) },
  });
}

export async function redefinirSenhaNativa(newPassword: string, token: string) {
  return (await criarClienteAuthNativo()).resetPassword({
    newPassword,
    token,
    fetchOptions: { signal: AbortSignal.timeout(AUTH_TIMEOUT_MS) },
  });
}

export async function consultarSessaoNativa(token: string) {
  return (await criarClienteAuthNativo()).getSession({
    fetchOptions: {
      headers: {
        Origin: new URL(process.env.NEXT_PUBLIC_API_URL!).origin,
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    },
  });
}

export async function encerrarSessaoNativa(token: string) {
  return (await criarClienteAuthNativo()).signOut({
    fetchOptions: {
      headers: {
        Origin: new URL(process.env.NEXT_PUBLIC_API_URL!).origin,
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    },
  });
}
// Consulta uma sessão nativa do Better Auth utilizando os cookies recebidos pelo servidor Next.js
export async function consultarSessaoNativaPorCookie(cookieHeader: string,) {
  return (await criarClienteAuthNativo()).getSession({
    fetchOptions: {
      headers: {
        Origin: new URL(process.env.NEXT_PUBLIC_API_URL!).origin,
        Cookie: cookieHeader
      },
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS)
    }
  });
}