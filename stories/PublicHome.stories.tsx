import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PublicHomeContent } from "@/components/home/public-home-content";
import { resumirDoacoes } from "@/lib/landing";
import { resultadoDoacoesExemplo } from "@/stories/fixtures/doacoes";

const categoriasExemplo = [
  { _id: "000000000000000000000101", nome: "Móveis" },
  { _id: "000000000000000000000102", nome: "Livros" },
  { _id: "000000000000000000000103", nome: "Brinquedos" },
  { _id: "000000000000000000000104", nome: "Calçados" },
];

const meta = {
  title: "Páginas/Home pública",
  component: PublicHomeContent,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PublicHomeContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ComDoacoesDeExemplo: Story = { args: { resumo: resumirDoacoes(resultadoDoacoesExemplo, categoriasExemplo) } };
export const SemDoacoesPublicadas: Story = {
  args: { resumo: resumirDoacoes({ ...resultadoDoacoesExemplo, docs: [], totalDocs: 0 }, categoriasExemplo) },
};
export const FalhaAoCarregarFeed: Story = { args: { resumo: null } };
export const Celular: Story = {
  args: { resumo: resumirDoacoes(resultadoDoacoesExemplo, categoriasExemplo) },
  globals: { viewport: { value: "mobile", isRotated: false } },
};
