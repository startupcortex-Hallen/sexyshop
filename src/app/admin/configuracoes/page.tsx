import { requireAdminPage } from '@/lib/admin-guard';
import { CheckCircle2, CircleAlert, KeyRound } from 'lucide-react';
import { updateSettings } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { getGateway } from '@/lib/payment';
import { getEnvStatus, getSettings } from '@/lib/settings';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Configurações' };

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const [settings, env] = await Promise.all([getSettings(), Promise.resolve(getEnvStatus())]);
  const gateway = getGateway();
  const gatewayMissing = gateway.missingConfig();

  const checks = [
    { label: 'Supabase (URL pública, anon key e service role)', ok: env.supabase, hint: 'NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY' },
    { label: 'URL pública do site (HTTPS)', ok: Boolean(env.siteUrl && !/localhost|127\.0\.0\.1/.test(env.siteUrl)), hint: 'NEXT_PUBLIC_SITE_URL — usada no retorno e no webhook da InfinitePay' },
    { label: 'InfinitePay — handle (InfiniteTag)', ok: env.infinitePayHandle, hint: 'INFINITEPAY_HANDLE (sem o $)' },
    { label: 'InfinitePay — API Key', ok: env.infinitePayApiKey, hint: 'INFINITEPAY_API_KEY (inchk_...) — necessária para pagamento único, validade do link e desconto Pix' },
    { label: 'E-mail transacional (Resend)', ok: env.resend && env.emailFrom, hint: 'RESEND_API_KEY e EMAIL_FROM' },
    { label: 'WhatsApp Cloud API (opcional)', ok: env.whatsappCloud, hint: 'WHATSAPP_TOKEN e WHATSAPP_PHONE_NUMBER_ID' },
    { label: 'Cron das automações', ok: env.cronSecret, hint: 'CRON_SECRET — agende /api/cron/automations (ex.: Vercel Cron a cada 30 min)' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Sistema</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Configurações da loja</h1>
        <p className="mt-1 text-sm text-ink-muted">Identidade, contatos, regras comerciais, privacidade e integrações. Nenhuma chave secreta é exibida ou armazenada no banco: credenciais ficam apenas em variáveis de ambiente do servidor.</p>
      </div>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-display text-xl text-ink">
          <KeyRound className="h-5 w-5 text-wine-700" aria-hidden /> Ativação de integrações (ambiente)
        </h2>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {checks.map((check) => (
            <li key={check.label} className={cn('flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs', check.ok ? 'border-emerald-100 bg-emerald-50/50' : 'border-amber-200 bg-amber-50/60')}>
              {check.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />}
              <span>
                <span className="block font-semibold text-ink">{check.label}</span>
                <span className="block text-ink-muted">{check.ok ? 'Configurado' : 'Pendente'}{!check.ok ? ` — ${check.hint}` : ''}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 rounded-2xl bg-cream p-4 text-xs leading-relaxed text-ink-muted">
          <strong className="text-ink-soft">Pagamento ativo:</strong> {gateway.label} — {gateway.isConfigured() ? 'pronto para gerar links de pagamento.' : 'checkout online indisponível até configurar o handle.'}
          {gatewayMissing.length > 0 && (
            <span className="block">
              Itens pendentes: {gatewayMissing.join('; ')}.
            </span>
          )}
          <span className="block">
            Para ativar em produção, defina as variáveis no painel de hospedagem (Vercel/Netlify) e faça um novo deploy. Em desenvolvimento, edite o arquivo <code>.env.local</code>. Webhook da InfinitePay: <code>/api/webhooks/infinitepay</code>. A confirmação de pagamento é sempre validada pelo <code>payment_check</code> oficial — o webhook não possui assinatura e nunca é aceito sozinho.
          </span>
        </div>
      </section>

      <ActionForm action={updateSettings} submitLabel="Salvar configurações" className="space-y-5">
        <section className="card p-5">
          <h2 className="font-display text-xl text-ink">Identidade e SEO</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Nome da loja *</label>
              <input name="store_name" defaultValue={settings.store_name} required className="input" />
            </div>
            <div>
              <label className="label">Assinatura da marca *</label>
              <input name="tagline" defaultValue={settings.tagline} required className="input" />
            </div>
            <div>
              <label className="label">URL do logotipo (opcional)</label>
              <input name="logo_url" defaultValue={settings.logo_url ?? ''} className="input" placeholder="Deixe vazio para usar o logotipo em texto" />
            </div>
            <div>
              <label className="label">Imagem de compartilhamento (Open Graph)</label>
              <input name="og_image_url" defaultValue={settings.og_image_url ?? ''} className="input" placeholder="https://..." />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Texto da barra superior (anúncio)</label>
              <input name="announcement_text" defaultValue={settings.announcement_text ?? ''} className="input" maxLength={240} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Título SEO padrão</label>
              <input name="seo_title" defaultValue={settings.seo_title ?? ''} className="input" maxLength={180} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Descrição SEO padrão</label>
              <textarea name="seo_description" defaultValue={settings.seo_description ?? ''} className="textarea min-h-[70px]" maxLength={320} />
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-xl text-ink">Contato, redes e dados comerciais</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">WhatsApp (somente números com DDI/DDD)</label>
              <input name="whatsapp" defaultValue={settings.whatsapp ?? ''} className="input" placeholder="5577999510020" />
            </div>
            <div>
              <label className="label">Telefone</label>
              <input name="phone" defaultValue={settings.phone ?? ''} className="input" placeholder="77999510020" />
            </div>
            <div>
              <label className="label">E-mail de contato</label>
              <input name="email" defaultValue={settings.email ?? ''} className="input" placeholder="contato@seudominio.com.br" />
            </div>
            <div>
              <label className="label">Endereço / texto de localização</label>
              <input name="address_text" defaultValue={settings.address_text ?? ''} className="input" />
            </div>
            <div>
              <label className="label">Instagram (URL ou @perfil)</label>
              <input name="instagram" defaultValue={settings.instagram ?? ''} className="input" placeholder="https://instagram.com/sualoja" />
            </div>
            <div>
              <label className="label">Facebook (URL ou perfil)</label>
              <input name="facebook" defaultValue={settings.facebook ?? ''} className="input" />
            </div>
            <div>
              <label className="label">TikTok (URL)</label>
              <input name="tiktok" defaultValue={settings.tiktok ?? ''} className="input" />
            </div>
            <div>
              <label className="label">Razão social (exibida no rodapé)</label>
              <input name="legal_name" defaultValue={settings.legal_name ?? ''} className="input" />
            </div>
            <div>
              <label className="label">CNPJ (opcional)</label>
              <input name="cnpj" defaultValue={settings.cnpj ?? ''} className="input" />
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-xl text-ink">Comercial, frete e parcelamento</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Frete grátis acima de (R$) *</label>
              <input name="free_shipping_threshold" type="number" step="0.01" min={0} defaultValue={String(Number(settings.free_shipping_threshold))} required className="input" />
            </div>
            <div>
              <label className="label">Parcelas máximas no cartão</label>
              <input name="max_installments" type="number" min={1} max={12} defaultValue={settings.max_installments} className="input" />
            </div>
            <div>
              <label className="label">Parcelas sem juros (até)</label>
              <input name="interest_free_installments" type="number" min={1} max={12} defaultValue={settings.interest_free_installments} className="input" />
            </div>
            <div>
              <label className="label">Valor mínimo da parcela (R$)</label>
              <input name="min_installment_value" type="number" step="0.01" min={1} defaultValue={String(Number(settings.min_installment_value))} className="input" />
            </div>
            <div>
              <label className="label">Desconto no Pix (%)</label>
              <input name="pix_discount_percent" type="number" step="0.01" min={0} max={90} defaultValue={String(Number(settings.pix_discount_percent))} className="input" />
              <p className="mt-1 text-[10px] text-ink-muted">Aplicado no checkout InfinitePay via API Key.</p>
            </div>
            <div>
              <label className="label">Alerta de estoque baixo (un.)</label>
              <input name="low_stock_threshold" type="number" min={0} defaultValue={settings.low_stock_threshold} className="input" />
            </div>
            <div>
              <label className="label">Expirar pedido pendente após (horas)</label>
              <input name="order_expiry_hours" type="number" min={1} max={720} defaultValue={settings.order_expiry_hours} className="input" />
            </div>
            <div>
              <label className="label">Lembrete de carrinho após (horas)</label>
              <input name="abandoned_cart_hours" type="number" min={1} max={720} defaultValue={settings.abandoned_cart_hours} className="input" />
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-xl text-ink">Fidelidade, privacidade e analytics</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-2.5 rounded-2xl bg-cream p-3.5 text-sm text-ink-soft">
              <input type="checkbox" name="loyalty_enabled" defaultChecked={settings.loyalty_enabled} className="h-4 w-4 accent-wine-800" />
              Ativar programa de fidelidade (pontos por compra paga)
            </label>
            <label className="flex items-center gap-2.5 rounded-2xl bg-cream p-3.5 text-sm text-ink-soft">
              <input type="checkbox" name="age_gate_enabled" defaultChecked={settings.age_gate_enabled} className="h-4 w-4 accent-wine-800" />
              Exigir confirmação de maioridade (18+) antes de navegar
            </label>
            <div>
              <label className="label">Pontos por R$ 1 pago</label>
              <input name="loyalty_points_per_real" type="number" step="0.01" min={0} defaultValue={String(Number(settings.loyalty_points_per_real))} className="input" />
            </div>
            <div>
              <label className="label">Valor de cada ponto (centavos)</label>
              <input name="loyalty_point_value_cents" type="number" min={0} defaultValue={settings.loyalty_point_value_cents} className="input" />
              <p className="mt-1 text-[10px] text-ink-muted">Ex.: 5 centavos = 100 pontos viram R$ 5,00 de cupom.</p>
            </div>
            <div>
              <label className="label">Google Analytics 4 (ID de medição)</label>
              <input name="ga_measurement_id" defaultValue={settings.ga_measurement_id ?? ''} className="input" placeholder="G-XXXXXXXXXX" />
              <p className="mt-1 text-[10px] text-ink-muted">Carregado somente após consentimento no banner de cookies.</p>
            </div>
            <div>
              <label className="label">Meta Pixel (ID)</label>
              <input name="meta_pixel_id" defaultValue={settings.meta_pixel_id ?? ''} className="input" placeholder="123456789012345" />
              <p className="mt-1 text-[10px] text-ink-muted">Carregado somente após consentimento no banner de cookies.</p>
            </div>
          </div>
        </section>
      </ActionForm>
    </div>
  );
}
