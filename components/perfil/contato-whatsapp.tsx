import { MessageCircle, Phone } from "lucide-react";
import { linkWhatsApp, type PapelContato } from "@/lib/whatsapp";

type ContatoWhatsAppProps = {
    telefone?: string | null;
    nome: string;
    // Título do item e o papel de quem está abrindo a conversa, para a mensagem pronta.
    item: string;
    papel: PapelContato;
};

export function ContatoWhatsApp({ telefone, nome, item, papel }: ContatoWhatsAppProps) {
    if (!telefone?.trim()) return null;
    const link = linkWhatsApp(telefone, papel, nome, item);

    return (
        <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 text-slate-700">
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>
                    Telefone de {nome}:{" "}
                    <strong>{telefone}</strong>
                </span>
            </span>

            {link && (
                <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 font-medium text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Conversar no WhatsApp
                    <span className="sr-only">(abre em nova aba com uma mensagem pronta)</span>
                </a>
            )}
        </div>
    );
}
