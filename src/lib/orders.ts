import type { OrderRow } from './types';

export type OrderStatus = OrderRow['status'];
export type PaymentStatus = OrderRow['payment_status'];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pagamento confirmado',
  processing: 'Em preparação',
  shipped: 'Enviado',
  delivered: 'Entregue',
  canceled: 'Cancelado',
  refunded: 'Cancelado com estorno',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pago',
  failed: 'Falha no pagamento',
  canceled: 'Cancelado',
  refunded: 'Estornado',
};

export const ORDER_STATUS_TONES: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  processing: 'bg-sky-50 text-sky-800 border-sky-200',
  shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  canceled: 'bg-stone-100 text-stone-600 border-stone-200',
  refunded: 'bg-rose-50 text-rose-800 border-rose-200',
};

export const CAPTURE_METHOD_LABELS: Record<string, string> = {
  pix: 'Pix',
  credit_card: 'Cartão de crédito',
};

export function getNextAdminStatuses(status: OrderStatus): OrderStatus[] {
  switch (status) {
    case 'paid':
      return ['processing'];
    case 'processing':
      return ['shipped'];
    case 'shipped':
      return ['delivered'];
    default:
      return [];
  }
}

export function formatOrderNumber(orderNumber: number | string): string {
  return `#${orderNumber}`;
}

export const WHATSAPP_DISCREET_MESSAGE = 'Olá! Gostaria de ajuda com meu pedido feito no site.';
