"use client"

import { useEffect, useRef, useState } from "react"

export function TesteErroGlobal() {
    const [falha, setFalha] = useState(false)
    const simuladorRef = useRef<HTMLSpanElement>(null)

    useEffect(() => {
        const simulador = simuladorRef.current

        function provocarErro() {
            setFalha(true)
        }

        window.addEventListener("e2e:erro-global", provocarErro)

        simulador?.setAttribute("data-ready", "true")

        return () => {
            window.removeEventListener("e2e:erro-global", provocarErro)

            simulador?.setAttribute("data-ready", "false")
        }
    }, [])

    if (falha) {
        throw new Error("Erro global intencional E2E")
    }

    return (
        <span ref={simuladorRef} hidden data-test="simulador-erro-global" data-ready="false" />
    )
}
