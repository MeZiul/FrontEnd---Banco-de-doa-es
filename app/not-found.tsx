import Link from "next/link"
import { House, MapPinOff } from "lucide-react"

export default function NotFound() {
    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16">
            <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
                <div className="rounded-full bg-primary/10 p-6">
                    <MapPinOff className="size-12 text-primary" aria-hidden="true" />
                </div>

                <div className="space-y-3">
                    <span className="text-5xl font-bold text-primary">
                        404
                    </span>

                    <h1 className="text-2xl font-bold tracking-tight">
                        Página não encontrada
                    </h1>

                    <p className="text-muted-foreground">
                        A página que você está procurando não existe ou pode ter sido removida.
                    </p>
                </div>

                <Link href="/"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <House className="size-4" aria-hidden="true" />
                    Voltar para o início
                </Link>
            </div>
        </main>
    )
}