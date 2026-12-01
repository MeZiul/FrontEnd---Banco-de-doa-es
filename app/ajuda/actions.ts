"use server";

import { unstable_rethrow } from "next/navigation";
import { ErroApi, fetchApi } from "@/lib/api";
import { getToken } from "@/lib/auth-server";
import { CATEGORIAS_REPORTE } from "@/lib/reportes";

export type EstadoReporte = { sucesso?: boolean; mensagem?: string };

const texto = (form: FormData, campo: string, maximo: number) => String(form.get(campo) ?? "").trim().slice(0, maximo);

export async function enviarReporte(_anterior: EstadoReporte, form: FormData): Promise<EstadoReporte> {
  const categoria = texto(form, "categoria", 30);
  const descricao = texto(form, "descricao", 2000);
  if (!Object.hasOwn(CATEGORIAS_REPORTE, categoria)) return { mensagem: "Escolha o tipo do problema." };
  if (descricao.length < 10) return { mensagem: "Descreva o problema com pelo menos 10 caracteres." };

  const body = {
    categoria,
    descricao,
    pagina: texto(form, "pagina", 300),
    passos: texto(form, "passos", 2000),
    email_contato: texto(form, "email_contato", 254),
    navegador: texto(form, "navegador", 500),
  };
  const enviar = (token?: string) => fetchApi("reportes", { metodo: "POST", token, body, signal: AbortSignal.timeout(10000) });

  try {
    // Com sessão, o relato fica ligado à conta; sem sessão (ou com sessão vencida), segue como visitante.
    const token = await getToken({ permitirLoginDev: false }).catch(() => undefined);
    try {
      await enviar(token);
    } catch (erro) {
      if (!(token && erro instanceof ErroApi && [401, 498].includes(erro.status))) throw erro;
      await enviar();
    }
    return { sucesso: true, mensagem: "Recebemos seu relato. Obrigado por ajudar a melhorar a Doaí!" };
  } catch (erro) {
    unstable_rethrow(erro);
    return { mensagem: erro instanceof ErroApi && [400, 429].includes(erro.status) ? erro.message : "Não foi possível enviar agora. Tente novamente em instantes." };
  }
}
