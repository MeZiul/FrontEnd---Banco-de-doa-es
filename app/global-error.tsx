"use client"

import "./globals.css"
import { useEffect } from "react"
import { House, RefreshCw, ShieldAlert } from "lucide-react"

type GlobalErrorProps = {
    error: Error & { digest?: string }
    reset: () => void
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
    useEffect(() => {
        console.error("[Doaí] Erro global:", error)
    }, [error])

    return (
        <html lang="pt-br">
            <body className="min-h-screen bg-background text-foreground antialiased">
                <title>Erro inesperado | Doaí</title>

                <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
                    <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
                        <div className="rounded-full bg-primary/10 p-6">
                            <ShieldAlert className="size-12 text-primary" aria-hidden="true" />
                        </div>

                        <div className="space-y-3">
                            <h1 className="text-2xl font-bold tracking-tight">
                                Ocorreu um erro inesperado
                            </h1>

                            <p className="text-muted-foreground">
                                Não foi possível carregar o Doaí neste momento. Tente novamente ou retorne à página inicial.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <button type="button" onClick={() => reset()}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <RefreshCw className="size-4" aria-hidden="true" />
                                Tentar novamente
                            </button>

                            {/* A navegação nativa permite recuperar a aplicação após uma falha no layout raiz. */}
                            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                            <a href="/"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <House className="size-4" aria-hidden="true" />
                                Voltar para o início
                            </a>
                        </div>
                    </div>
                </main>
            </body>
        </html>
    )
}
