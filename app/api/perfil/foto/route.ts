import { revalidatePath } from "next/cache";
import { getToken, validarSessaoNativa } from "@/lib/auth-server";
import { ehMesmaOrigem } from "@/lib/mesma-origem";
import { ErroDoacao, MAX_FOTO, validarFotos } from "@/lib/doacao-validation";

const api = () => (process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL)?.replace(/\/$/, "");

async function autenticar(request: Request): Promise<string | Response> {
  if (!ehMesmaOrigem(request)) return Response.json({ mensagem: "Origem da solicitação inválida." }, { status: 403 });
  const token = await getToken();
  if (!token || !(await validarSessaoNativa(token))) return Response.json({ mensagem: "Entre novamente para alterar a foto." }, { status: 401 });
  return token;
}

// Lê no máximo `limite` bytes, inclusive em corpo chunked (sem Content-Length).
async function lerCorpoLimitado(request: Request, limite: number): Promise<Uint8Array<ArrayBuffer> | null> {
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array(0);
  const partes: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limite) {
      await reader.cancel();
      return null;
    }
    partes.push(value);
  }
  const bytes = new Uint8Array(total);
  let posicao = 0;
  for (const parte of partes) {
    bytes.set(parte, posicao);
    posicao += parte.byteLength;
  }
  return bytes;
}

async function repassar(resposta: Response, sucesso: string) {
  const json = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    return Response.json({ mensagem: json.message || json.erro || "Não foi possível alterar a foto." }, { status: resposta.status });
  }
  revalidatePath("/", "layout");
  return Response.json({ mensagem: sucesso, foto_perfil: json.data?.foto_perfil ?? null });
}

export async function POST(request: Request) {
  const token = await autenticar(request);
  if (token instanceof Response) return token;
  try {
    const corpo = await lerCorpoLimitado(request, MAX_FOTO + 65536);
    if (!corpo) return Response.json({ mensagem: "A foto excede o limite de 4 MB." }, { status: 413 });
    const dados = await new Response(corpo, { headers: { "content-type": request.headers.get("content-type") ?? "" } }).formData();
    const entradas = [...dados.entries()];
    if (entradas.length !== 1 || entradas[0][0] !== "foto" || !(entradas[0][1] instanceof File)) {
      throw new ErroDoacao("Envie uma única imagem.");
    }
    validarFotos([entradas[0][1]], 1);
    const base = api();
    if (!base) throw new Error("API indisponível");
    const resposta = await fetch(`${base}/perfil/foto`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: dados,
      signal: AbortSignal.timeout(30000),
    });
    return repassar(resposta, "Foto atualizada.");
  } catch (erro) {
    if (erro instanceof ErroDoacao) return Response.json({ mensagem: erro.message }, { status: 400 });
    console.error("Falha ao enviar a foto de perfil:", erro);
    return Response.json({ mensagem: "Não foi possível enviar a foto agora. Tente novamente." }, { status: 502 });
  }
}

export async function DELETE(request: Request) {
  const token = await autenticar(request);
  if (token instanceof Response) return token;
  try {
    const base = api();
    if (!base) throw new Error("API indisponível");
    const resposta = await fetch(`${base}/perfil/foto`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10000),
    });
    return repassar(resposta, "Foto removida.");
  } catch (erro) {
    console.error("Falha ao remover a foto de perfil:", erro);
    return Response.json({ mensagem: "Não foi possível remover a foto agora. Tente novamente." }, { status: 502 });
  }
}
