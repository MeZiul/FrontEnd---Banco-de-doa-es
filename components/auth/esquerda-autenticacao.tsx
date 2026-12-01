"use client"

import { usePathname } from "next/navigation";
import { DoaiIconCustom } from "@/components/shared/doai-icon";
import { Turminha } from "@/components/auth/turminha";
import estilos from "./entrada.module.css";

type Variante = "login" | "cadastro" | "completar";

const TEXTOS: Record<Variante, { titulo: string; texto: string }> = {
    login: {
        titulo: "O que sobra para você pode mudar o dia de alguém.",
        texto: "Conecte-se com pessoas da sua cidade e dê um novo destino ao que você não usa mais.",
    },
    cadastro: {
        titulo: "Comece a doar em poucos minutos.",
        texto: "Seu cadastro conecta você a pessoas da sua cidade que precisam do que você não usa mais.",
    },
    completar: {
        titulo: "Falta pouco para começar.",
        texto: "Com cidade, telefone e CPF, as doações perto de você aparecem e a retirada fica mais segura.",
    },
};

export default function EsquerdaAutenticacao({ variante }: { variante?: Variante }) {
    const pathname = usePathname();
    const atual = variante ?? (pathname === "/login" ? "login" : "cadastro");
    const { titulo, texto } = TEXTOS[atual];

    return (
        <div className="relative hidden flex-col justify-between overflow-hidden bg-blue-950 p-12 text-white lg:sticky lg:top-0 lg:flex lg:h-svh">
            {/* Topo: Logotipo */}
            <div className="flex items-start">
                <DoaiIconCustom />
            </div>

            {/* Centro: a turminha de objetos doados acompanha o formulário */}
            <div className={`flex flex-1 items-center justify-center py-8 ${estilos.palco}`}>
                <Turminha className="max-w-[40rem]" />
            </div>

            {/* Rodapé: Texto */}
            <div key={atual} className={`max-w-md space-y-3 ${estilos.texto}`}>
                <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-[-0.03em]">{titulo}</h2>
                <p className="text-base leading-relaxed text-blue-200">{texto}</p>
            </div>
        </div>
    )
}
