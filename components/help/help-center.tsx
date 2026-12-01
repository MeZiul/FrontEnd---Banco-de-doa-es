import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, CircleHelp, LifeBuoy, ShieldCheck } from "lucide-react";

const rastreadorProjeto = "https://gitlab.fslab.dev/f-brica-de-software-i-2026-1/banco-de-doa-es/frontend-banco-de-doacoes/-/issues/new";
const link = "font-semibold text-blue-800 underline underline-offset-4";

type Pergunta = { pergunta: string; resposta: ReactNode };

const grupos: { titulo: string; perguntas: Pergunta[] }[] = [
  {
    titulo: "Encontrar e receber",
    perguntas: [
      {
        pergunta: "Como encontro uma doação?",
        resposta: <p>Abra <Link href="/busca" className={link}>a busca de doações</Link>, informe o que procura e refine por categoria, condição ou localização. Os filtros ficam recolhidos; toque em “Filtros” para abri-los.</p>,
      },
      {
        pergunta: "Como demonstro interesse?",
        resposta: <p>Abra o anúncio e entre na sua conta para enviar uma mensagem de interesse. A pessoa doadora recebe o pedido e decide como continuar.</p>,
      },
      {
        pergunta: "Onde acompanho os itens que pedi?",
        resposta: <p>Em <Link href="/perfil/minhas-solicitacoes" className={link}>Minhas solicitações</Link> você vê cada pedido e o seu estado: aguardando resposta, aceito, recusado ou concluído. Também é possível cancelar um pedido que ainda não foi concluído.</p>,
      },
      {
        pergunta: "Meu interesse foi aceito. E agora?",
        resposta: <p>Você recebe uma notificação e o contato da pessoa doadora fica disponível. Use o botão do WhatsApp para abrir a conversa com uma mensagem pronta e combinem dia, horário e um local público para a retirada.</p>,
      },
      {
        pergunta: "Como confirmo que recebi o item?",
        resposta: <p>Depois da retirada, quem doou marca “Confirmar entrega” e você abre <Link href="/perfil/minhas-solicitacoes" className={link}>Minhas solicitações</Link> e usa “Confirmar que recebi”. Isso conclui a doação e libera as avaliações.</p>,
      },
    ],
  },
  {
    titulo: "Anunciar e doar",
    perguntas: [
      {
        pergunta: "Como anuncio um item?",
        resposta: <p>Entre na sua conta e escolha “Anunciar uma doação”. Descreva o item com clareza, informe sua condição e envie fotos. A pré-visualização ao lado mostra como o anúncio vai aparecer, e você pode arrastar as fotos para escolher a capa.</p>,
      },
      {
        pergunta: "Quantas fotos posso enviar?",
        resposta: <p>Até cinco fotos por anúncio, em JPEG, PNG ou WebP, com até 4 MB cada. A primeira foto é a capa que aparece na busca.</p>,
      },
      {
        pergunta: "Como aceito ou recuso um interessado?",
        resposta: <p>Em <Link href="/perfil/meus-anuncios" className={link}>Meus anúncios</Link>, abra os interesses recebidos de cada item e escolha quem vai receber. As demais pessoas são avisadas automaticamente.</p>,
      },
      {
        pergunta: "Posso editar ou encerrar um anúncio?",
        resposta: <p>Sim. Em <Link href="/perfil/meus-anuncios" className={link}>Meus anúncios</Link> você usa “Editar anúncio” enquanto o item está disponível ou “Cancelar doação” quando ele não puder mais ser doado.</p>,
      },
      {
        pergunta: "Que itens não posso anunciar?",
        resposta: <p>Medicamentos, armas, animais, bebidas alcoólicas, alimentos vencidos, documentos e qualquer item ilegal ou perigoso. A lista completa está nos <Link href="/termos" className={link}>Termos de Uso</Link>.</p>,
      },
      {
        pergunta: "A Doaí cobra pelos itens ou pela retirada?",
        resposta: <p>Não. Os itens publicados são doações e não podem ser cobrados. A retirada é combinada diretamente entre as pessoas; marque em um local público e seguro.</p>,
      },
    ],
  },
  {
    titulo: "Conta e perfil",
    perguntas: [
      {
        pergunta: "Posso entrar com a minha conta Google?",
        resposta: <p>Sim. Na primeira entrada pelo Google, a plataforma pede alguns dados complementares, como CPF e cidade, para concluir o cadastro. Enquanto o cadastro não for concluído, as áreas da conta ficam bloqueadas.</p>,
      },
      {
        pergunta: "Esqueci minha senha. O que faço?",
        resposta: <p>Na tela de login, use “Esqueceu sua senha?” e informe o e-mail da conta. Você recebe um link para criar uma nova senha, válido por uma hora.</p>,
      },
      {
        pergunta: "Como coloco uma foto no meu perfil?",
        resposta: <p>Em <Link href="/perfil/editar" className={link}>Editar perfil</Link>, escolha uma imagem na área da foto. Você pode trocá-la ou removê-la quando quiser.</p>,
      },
      {
        pergunta: "Como funcionam as notificações?",
        resposta: <p>O sino no topo mostra quantas notificações não foram lidas. Ao abrir uma, você vai direto para a página relacionada. Também é possível selecionar e apagar notificações ou limpar a caixa de entrada inteira.</p>,
      },
      {
        pergunta: "Como funcionam as avaliações?",
        resposta: <p>Depois que uma doação é concluída, quem doou e quem recebeu podem se avaliar. As notas formam a reputação exibida no perfil de cada pessoa.</p>,
      },
      {
        pergunta: "Como desativo minha conta?",
        resposta: <p>Em <Link href="/perfil/editar" className={link}>Editar perfil</Link>, use “Desativar minha conta”. Por segurança, pedimos sua senha (se a conta tiver uma) e um código enviado ao seu e-mail.</p>,
      },
    ],
  },
  {
    titulo: "Segurança",
    perguntas: [
      {
        pergunta: "Como denuncio um anúncio ou uma pessoa?",
        resposta: <p>Com uma conta ativa, abra o anúncio e use “Denunciar item ou doador”. Escolha o motivo e descreva o que aconteceu; o relato segue para análise da administração.</p>,
      },
      {
        pergunta: "Alguém pediu dinheiro, senha ou código. O que faço?",
        resposta: <p>Não envie nada. A Doaí nunca pede pagamento, senha ou código por mensagem. Interrompa a conversa e denuncie o anúncio ou a pessoa.</p>,
      },
      {
        pergunta: "Quem vê meu telefone e meus dados?",
        resposta: <p>O contato só é usado para combinar a retirada entre as pessoas envolvidas na doação. Veja os detalhes na <Link href="/privacidade" className={link}>Política de Privacidade</Link>.</p>,
      },
    ],
  },
];

export function HelpCenter() {
  return (
    <div className="space-y-8">
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300"><CircleHelp className="size-4" aria-hidden="true" /> Central de Ajuda</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">Como podemos ajudar?</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Orientações rápidas para encontrar, anunciar e combinar uma doação com cuidado.</p>
      </header>

      <section aria-labelledby="perguntas-titulo" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 id="perguntas-titulo" className="text-xl font-bold text-slate-950">Perguntas frequentes</h2>
        <nav aria-label="Temas das perguntas" className="mt-4 flex flex-wrap gap-2">
          {grupos.map(({ titulo }, indice) => (
            <a key={titulo} href={`#tema-${indice}`} className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">
              {titulo}
            </a>
          ))}
        </nav>
        <div className="mt-6 space-y-8">
          {grupos.map(({ titulo, perguntas }, indice) => (
            <section key={titulo} id={`tema-${indice}`} aria-labelledby={`tema-${indice}-titulo`} className="scroll-mt-24">
              <h3 id={`tema-${indice}-titulo`} className="text-sm font-semibold uppercase tracking-wide text-blue-800">{titulo}</h3>
              <div className="mt-2 divide-y divide-slate-200">
                {perguntas.map(({ pergunta, resposta }) => (
                  <details key={pergunta} className="group py-3">
                    <summary className="cursor-pointer rounded-lg py-2 text-base font-semibold text-slate-900 underline-offset-4 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800 group-open:text-blue-900">
                      {pergunta}
                    </summary>
                    <div className="max-w-3xl pb-1 pt-2 text-sm leading-relaxed text-slate-700">{resposta}</div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="seguranca-titulo" className="grid gap-4 md:grid-cols-2">
        <article className="rounded-3xl border border-sky-200 bg-sky-50 p-6">
          <ShieldCheck className="size-7 text-blue-800" aria-hidden="true" />
          <h2 id="seguranca-titulo" className="mt-4 text-lg font-bold text-slate-950">Combine com segurança</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">Prefira locais públicos para a retirada. Evite incluir documentos, endereço completo ou outras informações sensíveis no anúncio.</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/termos" className="text-blue-800 underline underline-offset-4">Termos de Uso</Link>
            <Link href="/privacidade" className="text-blue-800 underline underline-offset-4">Privacidade</Link>
          </div>
        </article>

        <article className="rounded-3xl border border-amber-300 bg-amber-50 p-6">
          <LifeBuoy className="size-7 text-amber-900" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-950">Encontrou um problema no aplicativo?</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">Conte à equipe qual página você abriu, o que tentou fazer e o que aconteceu. O registro técnico é feito no rastreador GitLab do projeto e exige acesso ao projeto.</p>
          <a href={rastreadorProjeto} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800">
            Relatar problema técnico <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </article>
      </section>
    </div>
  );
}
