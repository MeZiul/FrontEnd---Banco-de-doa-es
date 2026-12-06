"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

export function TesteErro() {
    const [falha, setFalha] = useState(false)
    const [hidratado, setHidratado] = useState(false)

    useEffect(() => {
        setHidratado(true)
    }, [])

    if (falha) {
        throw new Error("Erro intencional E2E")
    }

    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
            <h1>Página de teste de erro</h1>

            <Button type="button" data-test="botao-provocar-erro" disabled={!hidratado} onClick={() => setFalha(true)}>
                Provocar erro
            </Button>
        </main>
    )
}