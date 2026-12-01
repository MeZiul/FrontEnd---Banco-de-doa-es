"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { CampoSenha } from "@/components/shared/campo-senha"
import { entrar } from "@/app/(auth)/actions"
import { signIn } from "@/lib/auth-client"
import { useState, useTransition } from "react"
import { unstable_rethrow } from "next/navigation"
import Link from "next/link"
import { destinoInterno } from "@/lib/auth-validation"

export function LoginForm({
  className,
  destino,
  cadastroConcluido = false,
  ...props
}: React.ComponentProps<"form"> & { destino?: string; cadastroConcluido?: boolean }) {

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, iniciarLogin] = useTransition()
  const [lembrar, setLembrar] = useState(false)
  const [carregandoGoogle, setCarregandoGoogle] = useState(false)
  const processando = carregando || carregandoGoogle

  // Impede redirecionamentos para domínios externos
  const destinoSeguro = destinoInterno(destino)

  function login(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)

    iniciarLogin(async () => {
      try {
        const resultado = await entrar({ email, senha: password, lembrar }, destinoSeguro, { semRedirecionar: true })
        if (resultado.erro !== null) return setErro(resultado.erro)

        // A turminha comemora antes de sair; ela informa quanto esperar (0 se estiver oculta).
        const aviso = new CustomEvent("doai:login-sucesso", { detail: { aguardar: 0 } })
        window.dispatchEvent(aviso)
        if (aviso.detail.aguardar > 0) await new Promise(resolver => setTimeout(resolver, aviso.detail.aguardar))
        window.location.assign(resultado.destino)
      } catch (erro) {
        unstable_rethrow(erro)
        setErro("Não foi possível realizar o login. Tente novamente.")
      }
    })
  }

  // Login social com Google via Better Auth
  async function loginGoogle() {
    setErro(null)
    setCarregandoGoogle(true)

    try {
      const origin = window.location.origin

      const { error } = await signIn.social({
        provider: "google",
        requestSignUp: false,
        callbackURL: `${origin}/auth/google?destino=${encodeURIComponent(destinoSeguro)}`,
        errorCallbackURL: `${origin}/login`
      })

      if (error) {
        setErro(error.message || "Não foi possível entrar com Google. Verifique se você já possui uma conta.")

        setCarregandoGoogle(false)
      }
    } catch {
      setErro("Não foi possível autenticar com Google.")
      setCarregandoGoogle(false)
    }
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      {...props}
      onSubmit={login}
      aria-busy={processando}
    >
      {cadastroConcluido && (
        <p role="status" className="text-sm text-green-700">Conta criada com sucesso. Entre com seu e-mail e senha.</p>
      )}
      {erro && (
        <div role="alert" data-test="mensagemErroLogin" className="text-sm text-red-500">
          {erro}
        </div>
      )}

      <FieldGroup>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">
            Entrar na sua conta
          </h1>

          <p className="text-sm text-muted-foreground">
            Bem-vindo de volta! Preencha seus dados para continuar.
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="email">
            E-mail
          </FieldLabel>

          <Input data-test="credencialLogin"
            id="email"
            type="email"
            placeholder="seu@email.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={processando}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">
            Senha
          </FieldLabel>

          <CampoSenha data-test="senhaLogin"
            id="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={processando}
          />

          <div className="flex items-center justify-between">

            <label
              htmlFor="remember"
              className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground"
            >
              <input data-test="lembrarLogin"
                id="remember"
                type="checkbox"
                className="h-4 w-4 cursor-pointer accent-[#2973ba]"
                disabled={processando}
                checked={lembrar}
                onChange={(e) => setLembrar(e.target.checked)}
              />

              Lembrar de mim
            </label>

            <Link data-test="esqueceuSenhaLogin"
              href="/esqueci-senha"
              className="text-sm text-[#2973ba] hover:underline"
            >
              Esqueceu sua senha?
            </Link>

          </div>
        </Field>

        <Field>
          <Button data-test="buttonEntrar"
            type="submit"
            disabled={processando}
            className="w-full cursor-pointer bg-[#2973ba] text-white hover:bg-[#1e5bb4]"
          >
            {carregando ? "Entrando…" : "Entrar"}
          </Button>
        </Field>

        <FieldSeparator>
          Ou continuar com
        </FieldSeparator>

        <Field>
          <Button data-test="buttonGoogle"
            variant="outline"
            type="button"
            className="w-full cursor-pointer"
            onClick={loginGoogle}
            disabled={processando}
          >

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="size-4"
            >
              <path
                fill="#4285F4"
                d="M21.35 12.23c0-.79-.07-1.54-.2-2.27H12v4.3h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.140c1.84-1.69 2.91-4.18 2.91-7.42Z"
              />

              <path
                fill="#34A853"
                d="M12 21.5c2.63 0 4.84-.87 6.45-2.35l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.3v2.53A9.75 9.75 0 0 0 12 21.5Z"
              />

              <path
                fill="#FBBC05"
                d="M6.54 13.59A5.86 5.86 0 0 1 6.23 12c0-.55.11-1.09.31-1.59V7.88H3.3A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.05 1.05 4.12l3.24-2.53Z"
              />

              <path
                fill="#EA4335"
                d="M12 6.38c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.83 3.48 14.63 2.5 12 2.5a9.75 9.75 0 0 0-8.7 5.38l3.24 2.53C7.31 8.1 9.46 6.38 12 6.38Z"
              />
            </svg>

            {carregandoGoogle ? "Conectando ao Google…" : "Entrar com Google"}
          </Button>

          <FieldDescription className="text-center">
            Não tem uma conta?{" "}
            <Link data-test="buttonCadastrar"
              href="/cadastro"
              className="font-bold text-[#2973ba] underline underline-offset-4 hover:text-[#1e5bb4]"
            >
              Cadastre-se
            </Link>
          </FieldDescription>
        </Field>

      </FieldGroup>
    </form>
  )
}