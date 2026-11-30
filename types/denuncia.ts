export type TipoAlvoDenuncia = "ITEM" | "USUARIO";

export type StatusDenuncia = | "EM_ANALISE" | "PROCEDENTE" | "IMPROCEDENTE";

export type MotivoDenuncia = | "CONTEUDO_INAPROPRIADO" | "ITEM_PROIBIDO" | "FRAUDE" | "ASSEDIO" | "SPAM" | "OUTRO";

export type UsuarioDenuncia = {
    _id: string;
    nome: string;
};

export type ItemDenuncia = {
    _id: string;
    titulo: string;
    status: string;
};

export type Denuncia = {
    _id: string;
    denunciante_id: UsuarioDenuncia | string;
    tipo_alvo: TipoAlvoDenuncia;
    alvo_item_id?: ItemDenuncia | string | null;
    alvo_usuario_id?: UsuarioDenuncia | string | null;
    motivo: MotivoDenuncia;
    descricao?: string | null;
    status: StatusDenuncia;
    resposta_admin?: string | null;
    acao_tomada?: string | null;
    data_denuncia: string;
    data_analise?: string | null;
};

export type AtualizarDenuncia = {
    motivo?: MotivoDenuncia;
    descricao?: string | null;
};

export const MOTIVOS_DENUNCIA: Record<MotivoDenuncia, string> = {
    CONTEUDO_INAPROPRIADO: "Conteúdo inapropriado",
    ITEM_PROIBIDO: "Item proibido",
    FRAUDE: "Fraude",
    ASSEDIO: "Assédio",
    SPAM: "Spam",
    OUTRO: "Outro"
};

export const STATUS_DENUNCIA: Record<StatusDenuncia, string> = {
    EM_ANALISE: "Em análise",
    PROCEDENTE: "Procedente",
    IMPROCEDENTE: "Improcedente"
};