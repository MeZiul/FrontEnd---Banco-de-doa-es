import Link from "next/link";
import { MapPin } from "lucide-react";
import { FeedPhoto } from "@/components/feed/feed-photo";
import { cn } from "@/lib/utils";
import { CONDICOES, type ItemFeed } from "@/types/feed";

export function DonationCard({ item, src, href = `/doacoes/${item._id}`, selecionado = false }: {
  item: ItemFeed;
  src?: string;
  href?: string;
  selecionado?: boolean;
}) {
  const local = [item.cidade, item.uf].filter(Boolean).join(" / ") || "Localização não informada";

  return (
    <Link
      href={href}
      scroll={false}
      aria-current={selecionado ? "true" : undefined}
      className={cn(
        "group block overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        selecionado ? "border-blue-500 ring-2 ring-blue-500" : "border-slate-200 hover:border-blue-200"
      )}
    >
      <article>
        <FeedPhoto src={src} titulo={item.titulo} />
        <div className="space-y-2 p-4">
          <p className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-blue-900">{item.categoria_id?.nome || "Doação"}</p>
          <h3 className="break-words text-lg font-bold leading-snug text-slate-950 group-hover:text-blue-800">{item.titulo}</h3>
          <p className="text-sm text-slate-600">{CONDICOES[item.condicao_item] ?? "Condição não informada"}</p>
          <p className="flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="size-4 shrink-0 text-blue-800" aria-hidden="true" />{local}</p>
        </div>
      </article>
    </Link>
  );
}
