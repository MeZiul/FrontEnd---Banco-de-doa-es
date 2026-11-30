import type { CSSProperties } from "react";
import estilos from "./landing.module.css";

const DIGITOS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

// Número real que rola dígito a dígito no carregamento. Só CSS: sem JavaScript
// ou com movimento reduzido, o valor final aparece direto.
export function NumeroRolante({ valor, atraso = 600 }: { valor: number; atraso?: number }) {
  const texto = valor.toLocaleString("pt-BR");
  return (
    <span className="tabular-nums">
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {[...texto].map((caractere, indice) => /\d/.test(caractere) ? (
          <span key={indice} className={estilos.digito}>
            <span
              className={estilos.coluna}
              style={{ "--alvo": Number(caractere), "--atraso": `${atraso + indice * 90}ms` } as CSSProperties}
            >
              {DIGITOS.map(digito => <span key={digito}>{digito}</span>)}
            </span>
          </span>
        ) : <span key={indice}>{caractere}</span>)}
      </span>
    </span>
  );
}
