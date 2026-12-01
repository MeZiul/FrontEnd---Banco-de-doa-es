"use client"

import Link from "next/link"
import { useEffect } from "react"
import { House, RefreshCw, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"

type ErrorPageProps = {
    error: Error & { digest?: string };
    reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
    useEffect(() => {
        console.error("[Doaí] Erro de renderização:", error)
    }, [error])

    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16">
            <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
                <div className="rounded-full bg-primary/10 p-6">
                    <TriangleAlert className="size-12 text-primary" aria-hidden="true" />
                </div>

                <div className="space-y-3">
                    <h1 className="text-2xl font-bold tracking-tight">
                        Algo deu errado
                    </h1>

                    <p className="text-muted-foreground">
                        Não foi possível carregar esta página. Tente novamente ou retorne à página inicial.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button type="button" onClick={() => reset()} className="h-10 gap-2">
                        <RefreshCw className="size-4" aria-hidden="true" />
                        Tentar novamente
                    </Button>

                    <Link href="/"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <House className="size-4" aria-hidden="true" />
                        Voltar para o início
                    </Link>
                </div>
            </div>
        </main>
    )
}
