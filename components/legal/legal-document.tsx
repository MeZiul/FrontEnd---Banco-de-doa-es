import type { LegalSection } from "@/components/legal/legal-content";

const ancora = (titulo: string) => `secao-${titulo.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase()}`;

export function LegalDocument({
  title,
  updatedAt,
  introduction,
  sections,
}: {
  title: string;
  updatedAt: string;
  introduction: string;
  sections: readonly LegalSection[];
}) {
  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm" aria-labelledby="documento-titulo">
      <header className="border-b border-slate-200 bg-gradient-to-r from-sky-50 to-white p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">Doaí · Informações da plataforma</p>
        <h1 id="documento-titulo" className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-slate-700">{introduction}</p>
        <p className="mt-4 text-sm text-slate-600">Atualizado em {updatedAt}.</p>
        <nav aria-label="Nesta página" className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Nesta página</p>
          <ol className="mt-2 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {sections.map(section => (
              <li key={section.title}>
                <a href={`#${ancora(section.title)}`} className="text-blue-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </header>
      <div className="divide-y divide-slate-200 px-6 sm:px-8">
        {sections.map(section => (
          <section key={section.title} id={ancora(section.title)} className="scroll-mt-24 py-6 first:pt-7 last:pb-7" aria-labelledby={`${ancora(section.title)}-titulo`}>
            <h2 id={`${ancora(section.title)}-titulo`} className="text-lg font-bold text-slate-950">{section.title}</h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
              {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets && (
                <ul className="list-disc space-y-2 pl-5 marker:text-blue-800">
                  {section.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
