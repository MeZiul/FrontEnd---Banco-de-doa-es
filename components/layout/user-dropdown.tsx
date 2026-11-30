"use client"

import { useState, useRef, useEffect, useId } from "react";
import Link from "next/link";
import { ChevronDown, HandHeart, LogOut, Package, ShieldCheck, UserRound } from "lucide-react";
import { BotaoSair } from "@/components/auth/logout-button";
import { cn } from "@/lib/utils";

const item = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-800 focus-visible:bg-blue-50 focus-visible:text-blue-800 focus-visible:outline-none";
const icone = "size-4 shrink-0 text-slate-400";

export default function UserDropdown({ usuario }: { usuario: { nome: string; email: string; perfil: string } }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const iniciais = usuario.nome.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]).join("").toUpperCase() || "U";
  const fechar = () => setIsOpen(false);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative ml-2" ref={dropdownRef}>
      <button
        type="button"
        aria-label={`Conta de ${usuario.nome}`}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center gap-1 rounded-full p-0.5 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">{iniciais}</span>
        <ChevronDown aria-hidden="true" className={cn("size-4 text-slate-500 transition-transform duration-200", isOpen && "rotate-180")} />
      </button>

      <div
        id={menuId}
        onKeyDown={event => { if (event.key === "Escape") { fechar(); dropdownRef.current?.querySelector("button")?.focus(); } }}
        className={cn(
          "absolute right-0 top-full z-[100] mt-2 w-64 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10",
          "transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none",
          isOpen ? "visible scale-100 opacity-100" : "invisible pointer-events-none -translate-y-1 scale-95 opacity-0"
        )}
      >
        <div className="mb-1 flex items-center gap-3 border-b border-slate-100 px-3 pb-3 pt-2">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">{iniciais}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{usuario.nome}</p>
            <p className="truncate text-xs text-slate-500">{usuario.email}</p>
          </div>
        </div>

        <nav aria-label="Menu da conta" className="flex flex-col gap-0.5 py-1">
          <Link href="/perfil/meus-anuncios" className={item} onClick={fechar}><Package aria-hidden="true" className={icone} />Meus anúncios</Link>
          <Link href="/perfil/minhas-solicitacoes" className={item} onClick={fechar}><HandHeart aria-hidden="true" className={icone} />Minhas solicitações</Link>
          <Link href="/perfil" className={item} onClick={fechar}><UserRound aria-hidden="true" className={icone} />Meu perfil público</Link>
          {usuario.perfil === "ADMINISTRADOR" && <Link href="/admin/dashboard" className={item} onClick={fechar}><ShieldCheck aria-hidden="true" className={icone} />Administração</Link>}
        </nav>

        <div className="mt-1 border-t border-slate-100 pt-1">
          <BotaoSair
            icone={<LogOut aria-hidden="true" className="size-4 shrink-0" />}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none disabled:opacity-60"
          />
        </div>
      </div>
    </div>
  );
}
