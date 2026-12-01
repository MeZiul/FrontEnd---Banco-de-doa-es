// Caminhos relativos (/uploads/perfil/...) vêm da própria API; URLs absolutas só se forem http(s)
// ou blob: (prévia local de um arquivo recém-escolhido).
export function urlFotoPerfil(foto: string | null | undefined, apiBase = process.env.NEXT_PUBLIC_API_URL): string | undefined {
  if (!foto) return undefined;
  try {
    const url = foto.startsWith("/") ? (apiBase ? new URL(foto, apiBase) : null) : new URL(foto);
    return url && ["http:", "https:", "blob:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function iniciaisDoNome(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase() || "U";
}
