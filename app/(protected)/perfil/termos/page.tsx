import { redirect } from "next/navigation";

// Os termos vivem numa página pública só; o atalho antigo do perfil leva até ela.
export default function TermosPage() {
  redirect("/termos");
}
