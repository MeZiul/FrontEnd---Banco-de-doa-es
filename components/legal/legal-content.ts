export type LegalSection = {
  title: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

export const termosSections = [
  {
    title: "1. Sobre a Doaí",
    paragraphs: ["A Doaí é um projeto acadêmico que aproxima pessoas interessadas em oferecer e receber itens. O anúncio apresenta a oferta; a escolha de aceitar um interesse e combinar a retirada continua com as pessoas envolvidas."],
  },
  {
    title: "2. Aceite destes termos",
    paragraphs: ["Ao criar uma conta ou usar as funcionalidades da plataforma, você declara que leu e concorda com estes Termos de Uso e com a Política de Privacidade. Se não concordar, não utilize a plataforma."],
  },
  {
    title: "3. Quem pode usar",
    paragraphs: ["A conta é pessoal e destinada a maiores de 18 anos ou a pessoas que tenham a autorização de um responsável legal. Cada pessoa deve manter uma única conta, com dados verdadeiros e atualizados."],
  },
  {
    title: "4. Conta, senha e acesso",
    paragraphs: ["Você é responsável por manter sua senha em sigilo e por tudo o que for feito com a sua conta. O acesso também pode ser feito com uma conta Google, quando essa opção for escolhida no cadastro."],
    bullets: ["Não compartilhe sua senha nem códigos recebidos por e-mail.", "Encerre a sessão ao usar um computador compartilhado.", "Se suspeitar de uso indevido, redefina sua senha imediatamente."],
  },
  {
    title: "5. Anúncios e itens permitidos",
    paragraphs: ["Ao publicar um anúncio, informe o estado do item e suas condições de forma clara. Publique somente algo que você possa doar e não inclua dados pessoais seus ou de outras pessoas no texto ou nas fotos."],
    bullets: ["Não cobre pelo item: as ofertas da plataforma são doações.", "Não anuncie itens ilegais, perigosos ou impróprios para uso.", "Mantenha título, descrição, categoria, condição e localização fiéis ao que está sendo oferecido."],
  },
  {
    title: "6. Itens proibidos",
    paragraphs: ["Alguns itens não podem ser anunciados, mesmo de graça. Anúncios desse tipo podem ser removidos sem aviso prévio."],
    bullets: ["Medicamentos, substâncias controladas, bebidas alcoólicas e produtos de tabaco.", "Armas, munições, explosivos e produtos inflamáveis ou tóxicos.", "Animais vivos.", "Alimentos vencidos, abertos ou sem condições de consumo.", "Documentos, cartões, chips de celular e itens de terceiros sem autorização.", "Produtos falsificados, roubados ou com recall de segurança."],
  },
  {
    title: "7. Interesses e retirada",
    paragraphs: ["O pedido de interesse e a mensagem enviada pelo anúncio ajudam as pessoas a se organizarem. A pessoa doadora decide como prosseguir e a retirada é combinada diretamente entre as partes; a Doaí não realiza pagamentos, entrega ou transporte."],
    bullets: ["Confirme os detalhes do item antes de se deslocar.", "Prefira combinar a retirada em um local público e seguro.", "Não compartilhe senhas, códigos de acesso ou documentos para receber uma doação."],
  },
  {
    title: "8. Responsabilidades de quem doa",
    paragraphs: ["Quem doa responde pela veracidade do anúncio e pelo estado do item entregue. Depois de aceitar um interessado, mantenha o anúncio atualizado e avise caso o item deixe de estar disponível."],
  },
  {
    title: "9. Responsabilidades de quem recebe",
    paragraphs: ["Quem demonstra interesse deve fazê-lo com a intenção real de retirar o item, cumprir o que foi combinado e confirmar o recebimento na plataforma quando a doação for concluída. Itens recebidos não devem ser revendidos como se fossem da plataforma."],
  },
  {
    title: "10. Contato pelo WhatsApp",
    paragraphs: ["Depois que um interesse é aceito, a plataforma pode oferecer um atalho para conversar pelo WhatsApp com a mensagem inicial já preenchida. A conversa acontece fora da Doaí e segue as regras do próprio aplicativo de mensagens; trate a outra pessoa com respeito e não use o contato para outros fins."],
  },
  {
    title: "11. Avaliações",
    paragraphs: ["Ao final de uma doação, as pessoas envolvidas podem se avaliar. Avalie com honestidade e apenas com base na experiência da doação; avaliações ofensivas, falsas ou feitas em troca de vantagens podem ser removidas."],
  },
  {
    title: "12. Contas e convivência",
    paragraphs: ["Use a plataforma com respeito, forneça informações verdadeiras e não pratique fraude, assédio, discriminação ou spam. Cada pessoa é responsável pelas informações que envia e pelo uso de sua conta."],
  },
  {
    title: "13. Denúncias e moderação",
    paragraphs: ["Uma pessoa com conta ativa pode denunciar um item ou doador a partir da página do anúncio. Os relatos são encaminhados para análise da administração, que pode aplicar as medidas disponíveis no sistema, inclusive remover anúncios, suspender ou desativar contas."],
  },
  {
    title: "14. Desativação da conta",
    paragraphs: ["Você pode desativar sua conta a qualquer momento em Editar perfil. Por segurança, a desativação pede a confirmação da senha (quando a conta tiver uma) e de um código enviado ao seu e-mail. Depois de desativada, a conta deixa de acessar as áreas que exigem login e todas as sessões são encerradas."],
  },
  {
    title: "15. Conteúdo que você publica",
    paragraphs: ["Textos e fotos publicados continuam sendo seus. Ao publicá-los, você autoriza a Doaí a exibi-los na plataforma enquanto o anúncio ou perfil estiver ativo, apenas para o funcionamento do serviço. Publique somente fotos que você tenha o direito de usar."],
  },
  {
    title: "16. Limitação de responsabilidade",
    paragraphs: ["A Doaí apenas aproxima as pessoas e não é parte das doações. Não garantimos a qualidade, a segurança ou a disponibilidade dos itens anunciados, nem respondemos por acordos feitos entre as partes, deslocamentos ou encontros para retirada."],
  },
  {
    title: "17. Disponibilidade e mudanças",
    paragraphs: ["Como projeto acadêmico, a plataforma pode passar por manutenção, ficar indisponível ou ter funcionalidades alteradas. Estes termos podem ser atualizados; a versão vigente fica disponível nesta página, com a data da última atualização."],
  },
  {
    title: "18. Legislação aplicável",
    paragraphs: ["Estes termos seguem a legislação brasileira, incluindo o Código Civil, o Marco Civil da Internet (Lei nº 12.965/2014) e a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)."],
  },
] satisfies readonly LegalSection[];

export const privacidadeSections = [
  {
    title: "1. Sobre este aviso",
    paragraphs: ["Este aviso descreve, em linguagem simples, as informações tratadas pelas funcionalidades atuais da Doaí, um projeto acadêmico de banco de doações, conforme a Lei Geral de Proteção de Dados (LGPD)."],
  },
  {
    title: "2. Informações da conta e do perfil",
    paragraphs: ["O cadastro pode solicitar nome, e-mail, CPF, telefone, cidade, estado e senha. O perfil também pode conter uma biografia e uma foto fornecidas pela pessoa usuária. A senha é armazenada como hash, e não como texto legível."],
  },
  {
    title: "3. Login com Google",
    paragraphs: ["Quem entra com uma conta Google autoriza o recebimento do nome, do e-mail e da foto pública dessa conta. A Doaí não recebe sua senha do Google. O cadastro é concluído com os dados complementares pedidos na primeira entrada."],
  },
  {
    title: "4. Anúncios e participação",
    paragraphs: ["Para anunciar um item, a pessoa informa título, descrição, categoria, condição, localização e, se desejar, fotos. A plataforma também registra interesses, mensagens enviadas no pedido de interesse, mudanças de estado, avaliações, notificações e registros de operação usados pelas funcionalidades do sistema."],
  },
  {
    title: "5. Como as informações são usadas",
    paragraphs: ["As informações apoiam a criação e autenticação da conta, a publicação e busca de doações, a organização por localização, o contato entre participantes, o envio de códigos e avisos por e-mail, a moderação de relatos e o funcionamento das áreas administrativas."],
  },
  {
    title: "6. Bases legais",
    paragraphs: ["O tratamento se apoia principalmente na execução do serviço que você solicita ao criar a conta e usar a plataforma (art. 7º, V, da LGPD), no legítimo interesse de manter a plataforma segura e prevenir fraudes (art. 7º, IX) e, quando aplicável, no seu consentimento, como na escolha de entrar com o Google."],
  },
  {
    title: "7. O que outras pessoas podem ver",
    paragraphs: ["Os dados exibidos variam conforme a página, a participação na doação e as permissões da conta. Informações do anúncio — como título, descrição, categoria, condição, localização e fotos — aparecem no catálogo e na página do item. Dados de contato são usados nas funções que permitem combinar a retirada. Administradores autorizados podem consultar informações necessárias à moderação e à operação do sistema."],
    bullets: ["Evite inserir documentos, senhas, códigos ou endereço completo em anúncios e fotografias.", "Não publique informações de outra pessoa sem autorização."],
  },
  {
    title: "8. Compartilhamento",
    paragraphs: ["A Doaí não vende dados pessoais. As informações ficam na infraestrutura usada pelo projeto e podem passar por serviços necessários ao funcionamento, como o provedor de login do Google, o serviço de envio de e-mails e o armazenamento de imagens. Ao abrir uma conversa pelo WhatsApp, o contato passa a seguir a política de privacidade desse aplicativo."],
  },
  {
    title: "9. Sessão no navegador e cookies",
    paragraphs: ["O navegador usa um cookie de sessão para manter a autenticação. O token de acesso não fica disponível para leitura por JavaScript no navegador. Quando a opção de lembrar a sessão é usada, o cookie pode permanecer por até sete dias. A plataforma não usa cookies de publicidade nem de rastreamento de terceiros."],
  },
  {
    title: "10. Segurança",
    paragraphs: ["A comunicação é feita por conexão criptografada (HTTPS), as senhas são guardadas como hash e as fotos enviadas são reprocessadas para remover metadados, como a localização gravada pela câmera. Ações sensíveis, como desativar a conta, pedem confirmação adicional por código enviado ao e-mail. Há também limites de tentativas para dificultar abusos."],
  },
  {
    title: "11. Notificações e e-mails",
    paragraphs: ["A plataforma gera notificações sobre interesses, doações, avaliações e moderação. Você pode marcá-las como lidas e apagá-las na sua caixa de entrada. Os e-mails são usados apenas para funções do serviço, como recuperação de senha e códigos de confirmação."],
  },
  {
    title: "12. Edição, desativação e retenção",
    paragraphs: ["É possível editar os campos de perfil que o sistema disponibiliza, trocar ou remover a foto e apagar notificações. A desativação muda a conta para inativa; ela não significa a remoção imediata de todos os anúncios, interesses, avaliações e registros de auditoria, que podem ser mantidos para a segurança da plataforma e a apuração de denúncias. O projeto não define aqui um prazo único para apagar todos esses registros."],
  },
  {
    title: "13. Seus direitos",
    paragraphs: ["A LGPD garante a você, entre outros, os direitos de confirmar a existência de tratamento, acessar e corrigir seus dados, pedir informações sobre compartilhamento e solicitar a eliminação de dados tratados com base no consentimento, quando não houver outra base legal para mantê-los."],
    bullets: ["Acesso e correção: pela área Editar perfil.", "Demais pedidos: pelo canal de contato indicado na Central de Ajuda."],
  },
  {
    title: "14. Crianças e adolescentes",
    paragraphs: ["A plataforma não é direcionada a menores de 18 anos sem a autorização de um responsável legal. Se você identificar uma conta criada por criança sem essa autorização, use os canais indicados na Central de Ajuda."],
  },
  {
    title: "15. Atualizações e dúvidas",
    paragraphs: ["Esta página pode mudar quando as funcionalidades forem atualizadas; a data da última atualização aparece no topo. Para orientações de uso, consulte a Central de Ajuda."],
  },
] satisfies readonly LegalSection[];
