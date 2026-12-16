'use client';

import { useState } from 'react';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { cancelOrderAction, reconcilePaymentAction, updateOrderStatus } from '@/app/admin/actions';
import { ActionForm } from './ActionForm';

interface OrderActionsProps {
  orderId: string;
  orderNumber: number;
  status: string;
  paymentStatus: string;
  nextStatuses: string[];
  trackingCode: string | null;
}

const NEXT_LABELS: Record<string, string> = {
  processing: 'Iniciar preparação',
  shipped: 'Marcar como enviado',
  delivered: 'Marcar como entregue',
};

export function OrderActions({ orderId, orderNumber, status, paymentStatus, nextStatuses, trackingCode }: OrderActionsProps) {
  const [refundChecked, setRefundChecked] = useState(false);
  const canCancel = !['shipped', 'delivered', 'canceled', 'refunded'].includes(status);
  const isPaid = paymentStatus === 'paid';

  return (
    <div className="space-y-4">
      {nextStatuses.length > 0 && (
        <div className="card p-5">
          <h2 className="font-display text-lg text-ink">Atualizar status</h2>
          {nextStatuses.map((next) => (
            <ActionForm key={next} action={updateOrderStatus} submitLabel={NEXT_LABELS[next] ?? next} className="mt-3" buttonClassName="btn-primary">
              <input type="hidden" name="order_id" value={orderId} />
              <input type="hidden" name="new_status" value={next} />
              {next === 'shipped' && (
                <div>
                  <label htmlFor={`tracking-${orderId}`} className="label">
                    Código de rastreio (opcional)
                  </label>
                  <input id={`tracking-${orderId}`} name="tracking_code" defaultValue={trackingCode ?? ''} className="input" placeholder="Ex.: BR123456789" />
                  <p className="mt-1 text-[11px] text-ink-muted">O cliente recebe uma notificação discreta por e-mail, sem nomes de produtos.</p>
                </div>
              )}
              {next === 'processing' && <p className="text-xs leading-relaxed text-ink-muted">Confirma que o pagamento foi verificado e que a separação do pedido foi iniciada.</p>}
              {next === 'delivered' && <p className="text-xs leading-relaxed text-ink-muted">Marca o pedido como entregue e envia a notificação de entrega ao cliente.</p>}
            </ActionForm>
          ))}
        </div>
      )}

      {status === 'pending' && (
        <div className="card p-5">
          <h2 className="flex items-center gap-2 font-display text-lg text-ink">
            <RefreshCw className="h-4 w-4 text-wine-700" aria-hidden /> Conciliação manual
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
            Use somente com os dados do comprovante/retorno (transaction_nsu e slug). O sistema consulta o <code>payment_check</code> oficial da InfinitePay e só confirma se o pagamento estiver realmente aprovado.
          </p>
          <ActionForm action={reconcilePaymentAction} submitLabel="Consultar e confirmar" className="mt-3">
            <input type="hidden" name="order_id" value={orderId} />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">transaction_nsu</label>
                <input name="transaction_nsu" required className="input font-mono text-xs" placeholder="UUID da transação" />
              </div>
              <div>
                <label className="label">slug (fatura)</label>
                <input name="slug" required className="input font-mono text-xs" placeholder="Código da fatura" />
              </div>
            </div>
          </ActionForm>
        </div>
      )}

      {canCancel && (
        <div className="card border-rose-100 p-5">
          <h2 className="flex items-center gap-2 font-display text-lg text-ink">
            <XCircle className="h-4 w-4 text-rose-600" aria-hidden /> Cancelar pedido
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
            O cancelamento devolve o estoque reservado. {isPaid ? 'Como o pedido já está pago, faça o estorno primeiro pelo App/Conta Web da InfinitePay e confirme abaixo.' : 'O pedido ainda não foi pago, então nenhum estorno é necessário.'}
          </p>
          <ActionForm action={cancelOrderAction} submitLabel="Confirmar cancelamento" className="mt-3" buttonClassName="bg-rose-700 hover:bg-rose-600">
            <input type="hidden" name="order_id" value={orderId} />
            <div>
              <label htmlFor={`reason-${orderId}`} className="label">
                Motivo (opcional)
              </label>
              <input id={`reason-${orderId}`} name="reason" className="input" placeholder="Ex.: solicitado pelo cliente" />
            </div>
            {isPaid && (
              <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl bg-rose-50 p-3 text-xs leading-relaxed text-rose-900">
                <input type="checkbox" name="refund_confirmed" checked={refundChecked} onChange={(e) => setRefundChecked(e.target.checked)} className="mt-0.5 h-4 w-4 accent-rose-700" />
                Confirmo que o estorno do pedido #{orderNumber} foi realizado na InfinitePay (App ou Conta Web) e autorizo registrar o cancelamento com estorno.
              </label>
            )}
            {status === 'pending' && (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> O cliente será notificado por e-mail com linguagem discreta.
              </p>
            )}
          </ActionForm>
        </div>
      )}
    </div>
  );
}
