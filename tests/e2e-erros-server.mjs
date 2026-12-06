import { spawnSync } from "node:child_process"
import { cpSync, existsSync } from "node:fs"

const env = {
    ...process.env,
    NODE_ENV: "production",
    E2E_TEST: "true",
    PORT: "5174",
    HOSTNAME: "localhost"
}

console.log("[E2E] Gerando build de produção para testes...")

const build = spawnSync(process.execPath, [process.env.npm_execpath, "run", "build"], { stdio: "inherit", env })

if (build.error || build.status !== 0) {
    console.error("[E2E] Falha ao gerar o build.")
    process.exit(build.status || 1)
}

console.log("[E2E] Copiando arquivos estáticos...")

if (existsSync("public")) {
    cpSync("public", ".next/standalone/public", { recursive: true })
}

cpSync(".next/static", ".next/standalone/.next/static", { recursive: true })

console.log("[E2E] Iniciando servidor standalone...")
console.log("[E2E] http://localhost:5174")

const servidor = spawnSync(process.execPath, [".next/standalone/server.js"], { stdio: "inherit", env })

if (servidor.error) {
    console.error(servidor.error)
}

process.exit(servidor.status ?? 1)