export interface CheckoutItemInput {
  description: string;
  priceCents: number;
  quantity: number;
}

export interface CreateCheckoutInput {
  orderNumber: number;
  total: number;
  items: CheckoutItemInput[];
  customer?: { name?: string | null; email?: string | null; phone?: string | null };
  address?: {
    cep: string;
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    complement?: string | null;
  } | null;
  redirectUrl: string;
  webhookUrl: string;
  expiresAt?: Date | null;
  singlePayment?: boolean;
  pixDiscountPercent?: number | null;
  assuredInstallments?: number | null;
  requireDeliveryAddress?: boolean;
}

export interface CreateCheckoutResult {
  checkoutUrl: string;
  raw: unknown;
}

export interface PaymentCheckInput {
  orderNsu: string;
  transactionNsu: string;
  slug: string;
}

export interface PaymentCheckResult {
  paid: boolean;
  success: boolean;
  amountCents: number | null;
  paidAmountCents: number | null;
  installments: number | null;
  captureMethod: string | null;
  raw: unknown;
}

export interface PaymentGateway {
  id: string;
  label: string;
  isConfigured(): boolean;
  missingConfig(): string[];
  createCheckout(input: CreateCheckoutInput): Promise<CreateCheckoutResult>;
  checkPayment(input: PaymentCheckInput): Promise<PaymentCheckResult>;
}
