"use client"

import { useState, useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"

const subscribe = () => () => { }
const getSnapshot = () => true
const getServerSnapshot = () => false

export function TesteErro() {
    const [falha, setFalha] = useState(false)
    const hidratado = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

    if (falha) {
        throw new Error("Erro intencional E2E")
    }

    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
            <h1>Página de teste de erro</h1>

            <Button type="button" data-test="botao-provocar-erro" disabled={!hidratado} onClick={() => setFalha(true)} >
                Provocar erro
            </Button>
        </main>
    )
}