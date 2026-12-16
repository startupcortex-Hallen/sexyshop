export interface ContentSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
}

export interface ContentPage {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  updatedAt?: string;
  sections: ContentSection[];
}

export const CONTACT = {
  whatsapp: '5577999510020',
  whatsappLabel: '(77) 99951-0020',
  email: 'universointimobrrs@gmail.com',
  city: 'Barreiras - BA',
  since: 2017,
};

export const FOOTER_PAGES: { href: string; label: string }[] = [
  { href: '/como-comprar', label: 'Como comprar' },
  { href: '/entrega-gratis', label: 'Entrega grátis' },
  { href: '/perguntas-frequentes', label: 'Perguntas frequentes' },
  { href: '/trocas-e-devolucoes', label: 'Trocas e devoluções' },
  { href: '/politica-de-privacidade', label: 'Política de privacidade' },
  { href: '/termos-de-uso', label: 'Termos de uso' },
  { href: '/contato', label: 'Contato' },
];

export const CONTENT_PAGES: Record<string, ContentPage> = {
  contato: {
    slug: 'contato',
    title: 'Fale com a gente',
    description: 'Atendimento da Barreiras Sex Shop by Universo Íntimo pelo WhatsApp e e-mail, com discrição e cuidado.',
    eyebrow: 'Contato',
    sections: [
      {
        paragraphs: [
          'Nosso atendimento é feito de forma online e discreta. Tire dúvidas sobre produtos, pedidos, pagamentos e entregas pelos canais abaixo.',
        ],
      },
      {
        heading: 'WhatsApp',
        paragraphs: ['(77) 99951-0020 — toque no botão abaixo para iniciar uma conversa. Evite enviar dados sensíveis como senhas ou números completos de cartão.'],
      },
      {
        heading: 'E-mail',
        paragraphs: ['universointimobrrs@gmail.com — para assuntos administrativos, privacidade de dados (LGPD), trocas e solicitações formais.'],
      },
      {
        heading: 'Loja online',
        paragraphs: ['Barreiras Sex Shop by Universo Íntimo atua em Barreiras (BA) desde 2017. A operação é exclusivamente online, com entregas locais e envio para todo o Brasil.'],
      },
      {
        heading: 'Privacidade no atendimento',
        list: [
          'Não envie fotos íntimas ou documentos desnecessários.',
          'Em pedidos com mais de 10 dias, informe apenas o número do pedido.',
          'Nossas mensagens nunca exibem o nome dos produtos comprados.',
        ],
      },
    ],
  },
  'perguntas-frequentes': {
    slug: 'perguntas-frequentes',
    title: 'Perguntas frequentes',
    description: 'Respostas sobre compra, pagamento, entrega discreta, prazos, trocas e privacidade na Barreiras Sex Shop.',
    eyebrow: 'Ajuda',
    sections: [
      {
        heading: 'Como faço meu pedido?',
        paragraphs: [
          'Escolha os produtos, adicione ao carrinho, informe seus dados e endereço, selecione a forma de entrega e finalize o pagamento no checkout seguro da InfinitePay. Você recebe a confirmação por e-mail e pode acompanhar o pedido pelo link enviado.',
        ],
      },
      {
        heading: 'Quais formas de pagamento são aceitas?',
        paragraphs: [
          'Pix e cartão de crédito em até 12x pelo Checkout Integrado da InfinitePay. O parcelamento sem juros é de até 3x para produtos elegíveis. O Pix é confirmado em segundos e o pedido é liberado automaticamente após a confirmação oficial da InfinitePay.',
        ],
      },
      {
        heading: 'Preciso ter conta para comprar?',
        paragraphs: ['Não. Você pode comprar como visitante. Criar uma conta é opcional e permite acompanhar pedidos, favoritos, histórico e participar do programa de fidelidade quando ativo.'],
      },
      {
        heading: 'A embalagem é discreta?',
        paragraphs: [
          'Sim. Todos os pedidos são enviados em embalagem externa neutra, sem imagens ou descrições do conteúdo. As notificações de pedido e envio também não exibem os nomes dos produtos.',
        ],
      },
      {
        heading: 'Qual o prazo de entrega?',
        paragraphs: [
          'A entrega local em Barreiras (BA) tem prazo estimado de 1 a 2 dias úteis. Para outras cidades, o prazo varia de 3 a 14 dias úteis conforme a região. O prazo exato aparece no checkout após informar o CEP.',
        ],
      },
      {
        heading: 'O frete é grátis?',
        paragraphs: ['Em compras acima de R$ 200, a entrega é grátis para bairros dentro da cidade de Barreiras (BA). Cupons de frete grátis podem ser aplicados no carrinho.'],
      },
      {
        heading: 'Posso trocar um produto?',
        paragraphs: [
          'Por questões de higiene e segurança, não realizamos trocas de produtos íntimos e lingeries, exceto em caso exclusivo de defeito de fabricação, conforme o art. 18 do Código de Defesa do Consumidor. Veja todos os detalhes na página de Trocas e Devoluções.',
        ],
      },
      {
        heading: 'Meus dados estão protegidos?',
        paragraphs: ['Sim. Tratamos seus dados de acordo com a LGPD e mantemos as informações de pedidos em ambiente restrito. Consulte a Política de Privacidade para saber mais.'],
      },
      {
        heading: 'Tenho menos de 18 anos. Posso comprar?',
        paragraphs: ['Não. O catálogo é destinado exclusivamente a pessoas maiores de 18 anos. Ao finalizar uma compra você confirma essa condição.'],
      },
    ],
  },
  'como-comprar': {
    slug: 'como-comprar',
    title: 'Como comprar',
    description: 'Passo a passo para comprar com segurança e discrição na Barreiras Sex Shop by Universo Íntimo.',
    eyebrow: 'Ajuda',
    sections: [
      {
        heading: '1. Escolha seus produtos',
        paragraphs: [
          'Navegue pelas categorias, use a busca inteligente ou os filtros de preço, marca e disponibilidade. Em cada produto você vê o estoque real disponível e pode escolher a variação (cor, sabor, aroma, modelo ou tamanho).',
        ],
      },
      {
        heading: '2. Adicione ao carrinho',
        paragraphs: [
          'Revise quantidades no carrinho, aplique um cupom se tiver e acompanhe o indicador de frete grátis. O carrinho fica salvo no seu navegador e é recuperado quando você voltar.',
        ],
      },
      {
        heading: '3. Informe seus dados e endereço',
        paragraphs: [
          'Você pode comprar como visitante. Digite o CEP para preencher o endereço automaticamente e escolha a modalidade de entrega disponível para a sua região.',
        ],
      },
      {
        heading: '4. Finalize o pagamento',
        paragraphs: [
          'Ao clicar em "Finalizar pedido e pagar", você é levado ao checkout seguro da InfinitePay para pagar com Pix ou cartão de crédito. O pedido só é confirmado depois que a InfinitePay confirma o pagamento para a nossa loja.',
        ],
      },
      {
        heading: '5. Acompanhe seu pedido',
        paragraphs: ['Após o pagamento você volta para a página do pedido, com o status atualizado. Também enviamos um e-mail de confirmação e avisamos quando o pedido for enviado.'],
      },
      {
        heading: 'Dicas de segurança',
        list: [
          'Confira sempre o endereço do site antes de pagar.',
          'Nunca compartilhe senhas ou códigos de verificação.',
          'Em caso de dúvida, fale com a gente pelo WhatsApp (77) 99951-0020.',
        ],
      },
    ],
  },
  'entrega-gratis': {
    slug: 'entrega-gratis',
    title: 'Entrega grátis em Barreiras',
    description: 'Saiba como funciona a entrega grátis para compras acima de R$ 200 em Barreiras (BA).',
    eyebrow: 'Entrega',
    sections: [
      {
        heading: 'Regra do benefício',
        paragraphs: [
          'Em compras a partir de R$ 200 em produtos, a entrega local é grátis para bairros dentro da cidade de Barreiras (BA). O benefício é aplicado automaticamente no checkout ao escolher a modalidade "Entrega local em Barreiras".',
        ],
      },
      {
        heading: 'Como funciona',
        list: [
          'O valor considerado é o subtotal dos produtos, antes do frete.',
          'O endereço de entrega precisa estar na cidade de Barreiras (BA).',
          'O pedido é entregue em embalagem externa neutra, sem identificação do conteúdo.',
          'O prazo é combinado com a nossa equipe e informado no checkout.',
        ],
      },
      {
        heading: 'Outras cidades',
        paragraphs: [
          'Para endereços fora de Barreiras, o envio é calculado por região de CEP no checkout. O prazo e o valor aparecem antes do pagamento.',
        ],
      },
      {
        heading: 'Dúvidas',
        paragraphs: ['Fale com a gente pelo WhatsApp (77) 99951-0020 informando apenas o seu CEP.'],
      },
    ],
  },
  'trocas-e-devolucoes': {
    slug: 'trocas-e-devolucoes',
    title: 'Trocas e devoluções',
    description: 'Política de trocas e devoluções da Barreiras Sex Shop by Universo Íntimo.',
    eyebrow: 'Políticas',
    updatedAt: 'dezembro de 2026',
    sections: [
      {
        heading: 'Higiene e segurança',
        paragraphs: [
          'Por questões de higiene e segurança, não realizamos trocas de produtos íntimos e lingeries, exceto em caso exclusivo de defeito de fabricação, conforme o art. 18 do Código de Defesa do Consumidor. Essa prática garante mais tranquilidade e proteção para todos.',
        ],
      },
      {
        heading: 'Produto com defeito de fabricação',
        paragraphs: [
          'Se o seu produto apresentar defeito de fabricação, fale com a nossa equipe pelo WhatsApp (77) 99951-0020 ou pelo e-mail universointimobrrs@gmail.com em até 7 dias corridos após o recebimento, informando o número do pedido e descrevendo o problema.',
        ],
        list: [
          'O produto deve estar sem uso e na embalagem original.',
          'Poderemos solicitar fotos ou vídeo para análise.',
          'Após a análise, faremos a troca, o reparo ou a devolução do valor, conforme sua escolha e a legislação aplicável.',
        ],
      },
      {
        heading: 'Direito de arrependimento',
        paragraphs: [
          'Compras online têm direito de arrependimento em até 7 dias corridos após o recebimento (art. 49 do CDC), desde que o produto não tenha sido usado e esteja em condições de revenda. Produtos íntimos violados ou usados não podem ser devolvidos por motivo de higiene.',
        ],
      },
      {
        heading: 'Pedido com item incorreto ou faltando',
        paragraphs: ['Avise a nossa equipe em até 48 horas após o recebimento para conferirmos e enviarmos a correção sem custo.'],
      },
      {
        heading: 'Cancelamento antes do envio',
        paragraphs: ['Se o pedido ainda não foi enviado, entre em contato pelo WhatsApp com o número do pedido. Pedidos pagos cancelados têm o estorno registrado e seguem as regras do meio de pagamento utilizado.'],
      },
    ],
  },
  'politica-de-privacidade': {
    slug: 'politica-de-privacidade',
    title: 'Política de privacidade',
    description: 'Como a Barreiras Sex Shop by Universo Íntimo coleta, usa e protege dados pessoais, em conformidade com a LGPD.',
    eyebrow: 'Privacidade e LGPD',
    updatedAt: 'dezembro de 2026',
    sections: [
      {
        heading: '1. Quem somos e o que esta política cobre',
        paragraphs: [
          'Esta Política de Privacidade descreve como a Barreiras Sex Shop by Universo Íntimo ("nós") trata os dados pessoais de quem visita e compra em nosso site, em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD).',
          'Levamos a sua privacidade a sério: o conteúdo da sua compra é tratado com discrição e não é compartilhado sem necessidade.',
        ],
      },
      {
        heading: '2. Dados que coletamos',
        list: [
          'Dados de identificação e contato: nome, e-mail, telefone/WhatsApp e CPF (quando informado ou exigido para emissão fiscal).',
          'Dados de entrega: CEP, endereço, número, complemento, bairro, cidade e estado.',
          'Dados do pedido: produtos, valores, forma de pagamento, status e histórico de compras.',
          'Dados de navegação: itens no carrinho, favoritos, produtos visualizados e, mediante consentimento, estatísticas de uso e cookies de marketing.',
          'Dados de pagamento: o pagamento é processado pela InfinitePay no ambiente dela. Não armazenamos números completos de cartão nem senhas.',
        ],
      },
      {
        heading: '3. Finalidades e bases legais',
        list: [
          'Processar pedidos, emitir cobranças, entregar produtos e prestar atendimento — execução de contrato (art. 7º, V).',
          'Cumprir obrigações legais e regulatórias, como guarda de registros de acesso e documentos fiscais — obrigação legal (art. 7º, II).',
          'Enviar comunicações de marketing, ofertas e recuperação de carrinho — consentimento (art. 7º, I), que pode ser revogado a qualquer momento.',
          'Prevenir fraudes e garantir a segurança do site e dos pedidos — legítimo interesse (art. 7º, IX), sempre respeitando seus direitos.',
          'Medir desempenho e anúncios com Google Analytics e Meta Pixel — consentimento, coletado pelo banner de cookies.',
        ],
      },
      {
        heading: '4. Compartilhamento de dados',
        paragraphs: [
          'Compartilhamos apenas o necessário com operadores que nos ajudam a operar a loja: provedor de infraestrutura e banco de dados (Supabase), gateway de pagamento (InfinitePay), serviço de e-mail transacional e serviços de análise e anúncios quando autorizados. Não vendemos dados pessoais.',
        ],
      },
      {
        heading: '5. Cookies e tecnologias semelhantes',
        paragraphs: [
          'Usamos armazenamento local e cookies essenciais para manter seu carrinho, preferências e sessão. Cookies de análise e marketing só são ativados depois do seu consentimento no banner de cookies. Você pode limpar os dados do navegador ou recusar os cookies não essenciais a qualquer momento.',
        ],
      },
      {
        heading: '6. Discrição e segurança da informação',
        list: [
          'Embalagens externas são neutras, sem identificação do conteúdo.',
          'Notificações e mensagens sobre pedidos não exibem os nomes dos produtos.',
          'O acesso administrativo é restrito e auditado; operações sensíveis acontecem no servidor.',
          'Aplicamos controle de acesso, criptografia em trânsito e políticas de segurança no banco de dados (RLS).',
          'A loja é destinada a maiores de 18 anos e adota verificação de maioridade.',
        ],
      },
      {
        heading: '7. Retenção dos dados',
        paragraphs: [
          'Mantemos os dados pelo tempo necessário às finalidades acima, incluindo prazos legais de guarda de registros de compra e acesso. Depois desse período, os dados são eliminados ou anonimizados.',
        ],
      },
      {
        heading: '8. Seus direitos como titular',
        paragraphs: ['Você pode exercer os direitos previstos na LGPD, mediante requisição:'],
        list: [
          'Confirmação da existência de tratamento e acesso aos dados.',
          'Correção de dados incompletos, inexatos ou desatualizados.',
          'Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade.',
          'Portabilidade, quando aplicável.',
          'Eliminação dos dados tratados com base em consentimento e revogação do consentimento.',
          'Informação sobre compartilhamentos e sobre as consequências de não fornecer dados.',
        ],
      },
      {
        heading: '9. Como exercer seus direitos',
        paragraphs: ['Envie sua solicitação para universointimobrrs@gmail.com ou pelo WhatsApp (77) 99951-0020. Responderemos nos prazos legais, mediante confirmação de identidade para proteger seus dados.'],
      },
      {
        heading: '10. Alterações desta política',
        paragraphs: ['Podemos atualizar esta política para refletir mudanças legais ou operacionais. A versão vigente estará sempre publicada nesta página, com a data de atualização.'],
      },
    ],
  },
  'termos-de-uso': {
    slug: 'termos-de-uso',
    title: 'Termos de uso',
    description: 'Condições de uso do site e de compra na Barreiras Sex Shop by Universo Íntimo.',
    eyebrow: 'Políticas',
    updatedAt: 'dezembro de 2026',
    sections: [
      {
        heading: '1. Aceitação e maioridade',
        paragraphs: [
          'Ao acessar e comprar neste site, você declara ter 18 anos ou mais e concorda com estes Termos de Uso e com a Política de Privacidade. O catálogo contém produtos de conteúdo adulto e é destinado exclusivamente a maiores de idade.',
        ],
      },
      {
        heading: '2. Produtos e disponibilidade',
        paragraphs: [
          'As imagens são ilustrativas e podem sofrer variação de cor conforme a tela. O estoque é atualizado em tempo real, mas pode haver divergência em compras simultâneas; nesse caso, avisaremos e faremos o ajuste ou estorno.',
        ],
      },
      {
        heading: '3. Preços e pagamento',
        paragraphs: [
          'Os preços exibidos estão em reais (BRL) e podem ser alterados sem aviso prévio, respeitando o valor do pedido já confirmado. O pagamento é processado pela InfinitePay; o pedido é confirmado somente após a verificação oficial do pagamento.',
        ],
      },
      {
        heading: '4. Entrega',
        paragraphs: [
          'Os prazos são estimados e podem variar por fatores logísticos. A entrega local é feita em Barreiras (BA) e o envio para outras cidades ocorre por transportadora ou serviço postal, sempre em embalagem neutra.',
        ],
      },
      {
        heading: '5. Trocas, devoluções e cancelamento',
        paragraphs: ['Aplicam-se as regras da página de Trocas e Devoluções e a legislação consumerista, em especial o Código de Defesa do Consumidor.'],
      },
      {
        heading: '6. Conduta no site',
        list: [
          'É proibido usar o site para fins ilícitos, tentar fraudar pagamentos ou acessar áreas restritas.',
          'O conteúdo, a marca e as imagens não podem ser copiados sem autorização.',
          'Pedidos com indícios de fraude podem ser cancelados após análise.',
        ],
      },
      {
        heading: '7. Atendimento e foro',
        paragraphs: [
          'O atendimento ocorre pelo WhatsApp (77) 99951-0020 e pelo e-mail universointimobrrs@gmail.com. Fica eleito o foro do domicílio do consumidor para dirimir controvérsias, conforme a legislação aplicável.',
        ],
      },
    ],
  },
};
