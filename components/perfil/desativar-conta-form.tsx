"use client";

import { useEffect, useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { AlertTriangle, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CampoSenha } from "@/components/shared/campo-senha";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { desativarConta, solicitarCodigoDesativacao } from "@/app/(protected)/perfil/editar/actions";

const ESPERA_REENVIO = 60;

// Desativar pede a senha (se a conta tiver) e um código enviado ao e-mail.
export function DesativarContaForm({ precisaSenha }: { precisaSenha: boolean }) {
    const [aberto, setAberto] = useState(false);
    const [etapa, setEtapa] = useState<"senha" | "codigo">("senha");
    const [senha, setSenha] = useState("");
    const [codigo, setCodigo] = useState("");
    const [enviadoPara, setEnviadoPara] = useState("");
    const [espera, setEspera] = useState(0);
    const [erro, setErro] = useState<string | null>(null);
    const [pendente, iniciar] = useTransition();

    useEffect(() => {
        if (espera <= 0) return;
        const relogio = setTimeout(() => setEspera(atual => atual - 1), 1000);
        return () => clearTimeout(relogio);
    }, [espera]);

    function reiniciar() {
        setEtapa("senha");
        setSenha("");
        setCodigo("");
        setErro(null);
    }

    function enviarCodigo() {
        setErro(null);
        iniciar(async () => {
            try {
                const resultado = await solicitarCodigoDesativacao(senha);
                if (!resultado.sucesso) return setErro(resultado.mensagem);
                setEnviadoPara(resultado.enviadoPara ?? "seu e-mail");
                setEtapa("codigo");
                setEspera(ESPERA_REENVIO);
            } catch (falha) {
                unstable_rethrow(falha);
                setErro("Não foi possível enviar o código. Tente novamente.");
            }
        });
    }

    function confirmar() {
        setErro(null);
        iniciar(async () => {
            try {
                const resultado = await desativarConta(senha, codigo);
                if (!resultado.sucesso) setErro(resultado.mensagem);
            } catch (falha) {
                unstable_rethrow(falha);
                setErro("Não foi possível desativar a conta. Tente novamente.");
            }
        });
    }

    const podeEnviar = !precisaSenha || senha.length > 0;

    return (
        <section className="space-y-4 rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="size-5" aria-hidden="true" />
                <h2 className="text-lg font-semibold">Desativar conta</h2>
            </div>

            <p className="text-sm text-slate-500">
                Ao desativar sua conta, você perderá o acesso às funcionalidades que exigem autenticação na Doaí e todas as suas sessões serão encerradas. Para sua segurança, pedimos {precisaSenha ? "sua senha e " : ""}um código enviado ao seu e-mail.
            </p>

            <AlertDialog
                open={aberto}
                onOpenChange={(valor) => {
                    if (pendente) return;
                    setAberto(valor);
                    if (!valor) reiniciar();
                }}
            >
                <AlertDialogTrigger render={<Button type="button" variant="destructive" data-test="botao-desativar-conta" />}>
                    Desativar minha conta
                </AlertDialogTrigger>

                <AlertDialogContent data-test="dialog-desativar-conta" aria-busy={pendente}>
                    <form
                        className="grid gap-4"
                        onSubmit={(evento) => {
                            evento.preventDefault();
                            if (etapa === "senha") {
                                if (podeEnviar) enviarCodigo();
                            } else if (codigo.length === 6) {
                                confirmar();
                            }
                        }}
                    >
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                {etapa === "senha" ? "Confirme que é você" : "Digite o código do e-mail"}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                {etapa === "senha"
                                    ? precisaSenha
                                        ? "Informe sua senha. Em seguida enviaremos um código de 6 dígitos para o seu e-mail."
                                        : "Sua conta usa o login do Google. Enviaremos um código de 6 dígitos para o seu e-mail."
                                    : `Enviamos um código para ${enviadoPara}. Ele vale por 10 minutos.`}
                            </AlertDialogDescription>
                        </AlertDialogHeader>

                        {etapa === "senha" && precisaSenha && (
                            <div className="space-y-2">
                                <Label htmlFor="desativar-senha">Senha</Label>
                                <CampoSenha
                                    id="desativar-senha"
                                    value={senha}
                                    onChange={(evento) => setSenha(evento.target.value)}
                                    autoComplete="current-password"
                                    maxLength={128}
                                    autoFocus
                                    disabled={pendente}
                                    data-test="campo-senha-desativacao"
                                />
                            </div>
                        )}

                        {etapa === "codigo" && (
                            <div className="space-y-2">
                                <Label htmlFor="desativar-codigo" className="flex items-center gap-2">
                                    <MailCheck className="size-4 text-blue-700" aria-hidden="true" />
                                    Código de 6 dígitos
                                </Label>
                                <Input
                                    id="desativar-codigo"
                                    value={codigo}
                                    onChange={(evento) => setCodigo(evento.target.value.replace(/\D/g, "").slice(0, 6))}
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]{6}"
                                    maxLength={6}
                                    autoFocus
                                    disabled={pendente}
                                    className="text-center font-mono text-xl tracking-[0.5em]"
                                    data-test="campo-codigo-desativacao"
                                />
                                <button
                                    type="button"
                                    onClick={enviarCodigo}
                                    disabled={pendente || espera > 0}
                                    className="text-sm text-blue-700 underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
                                >
                                    {espera > 0 ? `Reenviar código em ${espera}s` : "Reenviar código"}
                                </button>
                            </div>
                        )}

                        {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}

                        <AlertDialogFooter>
                            <AlertDialogCancel disabled={pendente} data-test="botao-cancelar-desativacao">Cancelar</AlertDialogCancel>
                            {etapa === "senha" ? (
                                <Button type="submit" variant="destructive" disabled={pendente || !podeEnviar} data-test="botao-enviar-codigo">
                                    {pendente ? "Enviando…" : "Enviar código"}
                                </Button>
                            ) : (
                                <Button type="submit" variant="destructive" disabled={pendente || codigo.length !== 6} data-test="botao-confirmar-desativacao">
                                    {pendente ? "Desativando…" : "Confirmar desativação"}
                                </Button>
                            )}
                        </AlertDialogFooter>
                    </form>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    );
}
