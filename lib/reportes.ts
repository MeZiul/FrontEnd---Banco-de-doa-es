import type { CampoFiltro } from "@/components/shared/barra-filtros";

export const CATEGORIAS_REPORTE = {
  ERRO_TELA: "Algo não funciona ou aparece errado",
  LENTIDAO: "Lentidão ou página que não carrega",
  LOGIN_CONTA: "Login, cadastro ou conta",
  ANUNCIO: "Anúncios e fotos",
  NOTIFICACAO: "Notificações ou e-mails",
  SUGESTAO: "Sugestão de melhoria",
  OUTRO: "Outro assunto",
} as const;

export const STATUS_REPORTE = {
  NOVO: "Novo",
  EM_ANALISE: "Em análise",
  RESOLVIDO: "Resolvido",
  DESCARTADO: "Descartado",
} as const;

export type CategoriaReporte = keyof typeof CATEGORIAS_REPORTE;
export type StatusReporte = keyof typeof STATUS_REPORTE;

const opcoes = (rotulos: Record<string, string>) => Object.entries(rotulos).map(([valor, nome]) => ({ valor, nome }));

// Filtros da lista de problemas no admin (mesmos nomes que a API aceita).
export const FILTROS_REPORTES: readonly CampoFiltro[] = [
  { tipo: "select", nome: "status", rotulo: "Status", opcoes: opcoes(STATUS_REPORTE) },
  { tipo: "select", nome: "categoria", rotulo: "Tipo", opcoes: opcoes(CATEGORIAS_REPORTE) },
];
