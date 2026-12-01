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
