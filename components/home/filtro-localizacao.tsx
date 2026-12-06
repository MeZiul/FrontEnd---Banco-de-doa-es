"use client";

import { useState } from "react";
import { UFS } from "@/lib/feed";
import { CidadeSelect } from "@/components/shared/cidade-select";

// Filtro de localização da busca: como no cadastro, primeiro a UF e só então as cidades dela.
export function FiltroLocalizacao({ uf, cidade, classeCampo }: { uf: string; cidade: string; classeCampo: string }) {
  const [local, setLocal] = useState({ uf, cidade: uf ? cidade : "" });
  return (
    <>
      <label className="text-sm font-semibold text-slate-800">
        Estado (UF)
        <select
          className={classeCampo}
          name="uf"
          value={local.uf}
          // Trocar de estado limpa a cidade (a lista muda junto).
          onChange={(evento) => setLocal({ uf: evento.target.value, cidade: "" })}
        >
          <option value="">Todos os estados</option>
          {UFS.map((valor) => <option key={valor} value={valor}>{valor}</option>)}
        </select>
      </label>
      <div className="text-sm font-semibold text-slate-800">
        <label htmlFor="busca-cidade">Cidade</label>
        <CidadeSelect
          id="busca-cidade"
          uf={local.uf}
          value={local.cidade}
          onValueChange={(valor) => setLocal((atual) => ({ ...atual, cidade: valor }))}
          className="mt-1.5 h-auto rounded-xl border-slate-300 py-2.5 pl-3 shadow-sm md:text-sm"
          obrigatorio={false}
        />
        <input type="hidden" name="cidade" value={local.cidade} />
      </div>
    </>
  );
}
