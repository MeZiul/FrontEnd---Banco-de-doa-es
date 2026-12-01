import { fetchApiAutenticado } from "@/lib/auth-server";
import { EditarPerfilForm } from "@/components/perfil/editar-perfil-form";
import { DesativarContaForm } from "@/components/perfil/desativar-conta-form";
import { FotoPerfilEditor } from "@/components/perfil/foto-perfil-editor";
import type { Usuario } from "@/types/usuario";
import { redirect } from "next/navigation";

export default async function EditarPerfilPage() {
  const usuario = await fetchApiAutenticado<Usuario>("perfil", { signal: AbortSignal.timeout(10000) });
  if (usuario.cadastro_completo !== true) redirect("/cadastro?origem=google");
  return (
    <section className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">Editar perfil</h1><p className="mt-1 text-slate-500">Mantenha seus dados atualizados para facilitar suas doações.</p></div>
      <FotoPerfilEditor nome={usuario.nome} foto={usuario.foto_perfil} />
      <EditarPerfilForm perfil={{ nome: usuario.nome, email: usuario.email, telefone: usuario.telefone ?? "", cidade: usuario.cidade ?? "", uf: usuario.uf ?? "", bio: usuario.bio ?? "" }} />
      <DesativarContaForm />
    </section>
  );
}
