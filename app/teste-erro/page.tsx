import { notFound } from "next/navigation"
import { TesteErro } from "./teste-erro"

export const dynamic = "force-dynamic"

export default function TesteErroPage() {
    if (process.env.E2E_TEST === "true") return <TesteErro />

    notFound()
}