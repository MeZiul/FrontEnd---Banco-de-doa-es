export type NotificacaoOrigem = {
  tipo?: string | null;
  titulo?: string | null;
  referencia_tipo?: string | null;
  referencia_id?: string | null;
};

// Para onde a notificação leva quando é aberta. Sem origem navegável (sistema,
// denúncia, suspensão), devolve null e o item vira só "marcar como lida".
export function destinoNotificacao(n: NotificacaoOrigem): string | null {
  switch (n.tipo) {
    case "INTERESSE_RECEBIDO":
    case "INTERESSE_CANCELADO":
    case "DOACAO_CONFIRMADA":
      return "/perfil/meus-anuncios";
    case "INTERESSE_ACEITO":
    case "INTERESSE_RECUSADO":
      return "/perfil/minhas-solicitacoes";
    case "AVALIACAO_RECEBIDA":
      return "/perfil/minhas-avaliacoes";
    case "ITEM_CANCELADO":
      // O doador recebe "Anúncio cancelado…"; quem tinha interesse recebe "Item cancelado".
      return n.titulo?.startsWith("Anúncio") ? "/perfil/meus-anuncios" : "/perfil/minhas-solicitacoes";
    default:
      return null;
  }
}
