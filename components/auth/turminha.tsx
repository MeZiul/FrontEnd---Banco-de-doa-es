"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { ALTURA, Cena, LARGURA } from "./turminha/cena";
import { MotorTurminha } from "./turminha/motor";

// Objetos doados que acompanham o formulário. O desenho vem da Cena e o movimento do
// MotorTurminha; aqui só se ligam os eventos da página. Nunca lê o que é digitado.
export function Turminha({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const elemento = svg.current;
    if (!elemento) return;
    const motor = new MotorTurminha(elemento);

    // Só anima enquanto o painel está visível (no celular ele fica oculto).
    const visibilidade = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting && !document.hidden) motor.retomar();
      else motor.pausar();
    });
    visibilidade.observe(elemento);
    const aoTrocarAba = () => {
      if (document.hidden) motor.pausar();
      else if (elemento.getBoundingClientRect().width > 0) motor.retomar();
    };

    const aoMover = (evento: PointerEvent) => motor.moverPonteiro(evento.clientX, evento.clientY);
    const aoSair = (evento: MouseEvent) => { if (!evento.relatedTarget) motor.ponteiroSaiu(); };
    const aoPerderFoco = () => motor.ponteiroSaiu();
    const aoFocar = () => requestAnimationFrame(() => motor.focoMudou(document.activeElement));
    const aoDigitar = (evento: Event) => motor.digitou(evento.target as Element);
    const aoEnviar = () => motor.enviou();
    const aoComemorar = (evento: Event) => {
      const detalhe = (evento as CustomEvent<{ aguardar: number }>).detail;
      if (detalhe) detalhe.aguardar = Math.max(detalhe.aguardar, motor.comemorar());
    };
    const aoClicarCena = (evento: PointerEvent) => {
      const alvo = (evento.target as Element).closest("[data-n]")?.getAttribute("data-n");
      if (alvo) motor.clicar(alvo, evento.clientX, evento.clientY);
    };

    // Erros dos formulários aparecem como role="alert".
    const observador = new MutationObserver(registros => {
      const erro = registros.some(registro => [...registro.addedNodes].some(no =>
        no instanceof HTMLElement && (no.matches("[role=alert]") || no.querySelector("[role=alert]")) && no.textContent?.trim()));
      if (erro) motor.errou();
    });
    observador.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("pointermove", aoMover, { passive: true });
    window.addEventListener("mouseout", aoSair);
    window.addEventListener("blur", aoPerderFoco);
    document.addEventListener("visibilitychange", aoTrocarAba);
    document.addEventListener("focusin", aoFocar);
    document.addEventListener("focusout", aoFocar);
    document.addEventListener("click", aoFocar);
    document.addEventListener("input", aoDigitar);
    document.addEventListener("submit", aoEnviar);
    window.addEventListener("doai:login-sucesso", aoComemorar);
    elemento.addEventListener("pointerdown", aoClicarCena);

    return () => {
      motor.pausar();
      visibilidade.disconnect();
      observador.disconnect();
      window.removeEventListener("pointermove", aoMover);
      window.removeEventListener("mouseout", aoSair);
      window.removeEventListener("blur", aoPerderFoco);
      document.removeEventListener("visibilitychange", aoTrocarAba);
      document.removeEventListener("focusin", aoFocar);
      document.removeEventListener("focusout", aoFocar);
      document.removeEventListener("click", aoFocar);
      document.removeEventListener("input", aoDigitar);
      document.removeEventListener("submit", aoEnviar);
      window.removeEventListener("doai:login-sucesso", aoComemorar);
      elemento.removeEventListener("pointerdown", aoClicarCena);
    };
  }, []);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
      className={cn("h-auto w-full touch-manipulation select-none overflow-visible", className)}
      aria-hidden="true"
      focusable="false"
    >
      <Cena />
    </svg>
  );
}
