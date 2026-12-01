export type PapelContato = "doador" | "interessado";

// Número brasileiro com DDD ganha o 55; devolve null se não for um celular/fixo válido.
export function numeroWhatsApp(telefone: string | null | undefined): string | null {
  const numero = (telefone ?? "").replace(/\D/g, "");
  const completo = numero.length === 10 || numero.length === 11 ? `55${numero}` : numero;
  return /^55\d{10,11}$/.test(completo) ? completo : null;
}

const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0] || nome;

// A mensagem pronta muda conforme quem inicia a conversa.
export function mensagemWhatsApp(papel: PapelContato, nomeContato: string, item: string): string {
  const nome = primeiroNome(nomeContato);
  return papel === "doador"
    ? `Olá, ${nome}! Aceitei seu interesse no item "${item}" que anunciei na Doaí. Vamos combinar o dia, o horário e um local público para a retirada?`
    : `Olá, ${nome}! Meu interesse no item "${item}" que você anunciou na Doaí foi aceito. Obrigado! Quando e onde fica melhor para eu fazer a retirada?`;
}

export function linkWhatsApp(telefone: string | null | undefined, papel: PapelContato, nomeContato: string, item: string): string | null {
  const numero = numeroWhatsApp(telefone);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagemWhatsApp(papel, nomeContato, item))}` : null;
}
