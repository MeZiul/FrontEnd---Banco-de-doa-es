import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Turminha } from "@/components/auth/turminha";

// A turminha reage ao foco da página: os campos abaixo simulam o formulário.
function Demonstracao() {
  return (
    <div className="grid min-h-[34rem] gap-8 bg-blue-950 p-10 lg:grid-cols-2">
      <Turminha className="max-w-[34rem] self-center" />
      <form className="flex flex-col gap-4 self-center rounded-3xl bg-white p-6" onSubmit={evento => evento.preventDefault()}>
        <label className="grid gap-1 text-sm font-medium text-slate-900">E-mail<input id="email" className="rounded-lg border px-3 py-2" /></label>
        <label className="grid gap-1 text-sm font-medium text-slate-900">CPF<input id="cpf" className="rounded-lg border px-3 py-2" /></label>
        <label className="grid gap-1 text-sm font-medium text-slate-900">Senha<input id="password" type="password" className="rounded-lg border px-3 py-2" /></label>
        <button type="submit" className="rounded-lg bg-blue-800 px-4 py-2 font-semibold text-white">Enviar</button>
      </form>
    </div>
  );
}

const meta = {
  title: "Autenticação/Turminha",
  component: Demonstracao,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Demonstracao>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interativa: Story = {};
