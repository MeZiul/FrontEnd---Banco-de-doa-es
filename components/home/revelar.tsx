"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import estilos from "./landing.module.css";

type Estado = "pronto" | "esperando" | "visivel";

// Revela o bloco quando ele entra na tela. O HTML do servidor já vem visível;
// só o que está abaixo da dobra é escondido depois da hidratação.
export function Revelar({ children, atraso = 0, className, as: Tag = "div" }: {
  children: ReactNode;
  atraso?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const ref = useRef<HTMLElement>(null);
  const [estado, setEstado] = useState<Estado>("pronto");

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (elemento.getBoundingClientRect().top < window.innerHeight) return;
    setEstado("esperando");
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      setEstado("visivel");
      observador.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      data-estado={estado}
      className={cn(estilos.revelar, className)}
      style={{ "--atraso": `${atraso}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
