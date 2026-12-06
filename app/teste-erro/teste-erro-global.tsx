"use client"

import { useEffect, useState } from "react"

export function TesteErroGlobal() {
    const [falha, setFalha] = useState(false)
    const [hidratado, setHidratado] = useState(false)

    useEffect(() => {
        function provocarErro() {
            setFalha(true)
        }

        window.addEventListener("e2e:erro-global", provocarErro)

        setHidratado(true)

        return () => {
            window.removeEventListener("e2e:erro-global", provocarErro)
        }
    }, [])

    if (falha) {
        throw new Error("Erro global intencional E2E")
    }

    return (
        <span hidden data-test="simulador-erro-global" data-ready={hidratado} />
    )
}
