const MESSAGES: Record<string, string> = {
  EMPTY_CART: 'Seu carrinho está vazio.',
  TOO_MANY_ITEMS: 'Muitos itens diferentes no carrinho. Divida em mais de um pedido.',
  INVALID_ITEM: 'Um dos itens do carrinho é inválido. Atualize o carrinho e tente novamente.',
  INVALID_QUANTITY: 'Quantidade inválida em um dos itens.',
  DUPLICATE_ITEM: 'Há itens repetidos no carrinho. Atualize a página e tente novamente.',
  ITEM_UNAVAILABLE: 'Um dos produtos do carrinho não está mais disponível.',
  INVALID_NAME: 'Informe seu nome completo.',
  INVALID_EMAIL: 'Informe um e-mail válido.',
  INVALID_CPF: 'CPF inválido. Confira os números digitados.',
  COUPON_INVALID: 'Cupom inválido ou inexistente.',
  COUPON_NOT_STARTED: 'Este cupom ainda não está válido.',
  COUPON_EXPIRED: 'Este cupom expirou.',
  COUPON_LIMIT: 'Este cupom atingiu o limite de utilizações.',
  COUPON_MIN_SUBTOTAL: 'O valor mínimo para usar este cupom não foi atingido.',
  COUPON_FIRST_PURCHASE: 'Este cupom é válido apenas para a primeira compra.',
  ADDRESS_REQUIRED: 'Informe um endereço de entrega completo e válido.',
  SHIPPING_UNAVAILABLE: 'A modalidade de entrega selecionada não está disponível para este endereço.',
  MIN_ORDER_TOTAL: 'O valor mínimo do pedido é de R$ 1,00.',
  CHECKOUT_TOKEN_REQUIRED: 'Sessão de checkout inválida. Recarregue a página.',
  ORDER_NOT_FOUND: 'Pedido não encontrado.',
  CANNOT_CANCEL_SHIPPED: 'Pedidos já enviados ou entregues não podem ser cancelados por aqui.',
  REFUND_REQUIRED: 'Para cancelar um pedido pago, confirme que o estorno foi realizado na InfinitePay.',
  ROLE_CHANGE_NOT_ALLOWED: 'Alteração de permissão não permitida.',
  NAO_AUTENTICADO: 'Sua sessão expirou. Faça login novamente.',
  SEM_PERMISSAO: 'Acesso restrito a administradores.',
  NOT_AUTHENTICATED: 'Faça login para continuar.',
  CUSTOMER_NOT_FOUND: 'Cadastro de cliente não encontrado.',
  LOYALTY_DISABLED: 'O programa de fidelidade não está ativo.',
  INSUFFICIENT_POINTS: 'Você ainda não tem pontos suficientes para resgate.',
  PAYMENT_NOT_CONFIGURED: 'O pagamento online ainda está em ativação. Fale com a loja pelo WhatsApp para concluir seu pedido.',
  ORDER_ALREADY_PAID: 'Este pedido já foi pago.',
  PAYMENT_LINK_ERROR: 'Não foi possível gerar o link de pagamento agora. Tente novamente em instantes.',
};

export function translateDataError(input: unknown): string {
  const raw =
    typeof input === 'string'
      ? input
      : input && typeof input === 'object' && 'message' in input
        ? String((input as { message?: unknown }).message ?? '')
        : '';

  const cleaned = raw.replace(/^.*?message:\s*/i, '').trim();

  const stockMatch = raw.match(/INSUFFICIENT_STOCK:([^"\n]+)/i);
  if (stockMatch) {
    return `Estoque insuficiente para "${stockMatch[1].trim()}". Ajuste a quantidade no carrinho.`;
  }

  for (const [code, message] of Object.entries(MESSAGES)) {
    if (raw.includes(code)) return message;
  }

  if (/duplicate key|unique constraint/i.test(raw)) {
    return 'Já existe um registro com este código ou identificador. Verifique e tente novamente.';
  }
  if (/violates check constraint|invalid input syntax/i.test(raw)) {
    return 'Algum dado informado é inválido. Revise os campos e tente novamente.';
  }
  if (/fetch failed|ECONNREFUSED|ENOTFOUND|timeout/i.test(raw)) {
    return 'Não foi possível conectar ao serviço agora. Tente novamente em instantes.';
  }
  return cleaned && cleaned.length < 240 ? cleaned : 'Não foi possível concluir a operação. Tente novamente.';
}
