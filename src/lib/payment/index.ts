import { InfinitePayGateway } from './infinitepay';
import type { PaymentGateway } from './types';

const gatewayRegistry: Record<string, PaymentGateway> = {
  infinitepay: new InfinitePayGateway(),
};

export function getGateway(provider?: string | null): PaymentGateway {
  const id = (provider || process.env.PAYMENT_PROVIDER || 'infinitepay').trim().toLowerCase();
  const gateway = gatewayRegistry[id];
  if (!gateway) throw new Error(`Gateway de pagamento não suportado: ${id}`);
  return gateway;
}

export function listGateways(): PaymentGateway[] {
  return Object.values(gatewayRegistry);
}

export * from './types';
export { InfinitePayGateway, PaymentGatewayError } from './infinitepay';
