import { createAdminClient } from './supabase/admin';

export interface DispatchSummary {
  processed: number;
  sent: number;
  failed: number;
  skipped: number;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function textToHtml(text: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#292329">${escapeHtml(text).replace(/\n/g, '<br/>')}</div>`;
}

function onlyDigits(value: string | null | undefined): string {
  return (value ?? '').replace(/\D+/g, '');
}

async function sendEmail(params: { to: string; subject: string; body: string; storeName: string }): Promise<{ id: string | null; error: string | null }> {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  if (!apiKey) return { id: null, error: 'RESEND_API_KEY não configurada' };
  const from = (process.env.EMAIL_FROM ?? '').trim() || `${params.storeName} <onboarding@resend.dev>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        text: params.body,
        html: textToHtml(params.body),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const text = await res.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) {
      const msg = data?.message || data?.error?.message || `HTTP ${res.status}`;
      return { id: null, error: String(msg).slice(0, 400) };
    }
    return { id: typeof data?.id === 'string' ? data.id : null, error: null };
  } catch (err) {
    return { id: null, error: err instanceof Error ? err.message : 'Erro ao enviar e-mail' };
  }
}

async function sendWhatsApp(params: { to: string; body: string }): Promise<{ id: string | null; error: string | null }> {
  const token = (process.env.WHATSAPP_TOKEN ?? '').trim();
  const phoneId = (process.env.WHATSAPP_PHONE_NUMBER_ID ?? '').trim();
  if (!token || !phoneId) {
    return { id: null, error: 'WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID não configurados (envio manual disponível no painel)' };
  }
  const to = onlyDigits(params.to);
  if (to.length < 12) return { id: null, error: 'Telefone sem código do país (55)' };

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: false, body: params.body },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const text = await res.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      return { id: null, error: String(msg).slice(0, 400) };
    }
    const id = data?.messages?.[0]?.id;
    return { id: typeof id === 'string' ? id : null, error: null };
  } catch (err) {
    return { id: null, error: err instanceof Error ? err.message : 'Erro ao enviar WhatsApp' };
  }
}

export async function dispatchPendingNotifications(limit = 30): Promise<DispatchSummary> {
  const admin = createAdminClient();
  const summary: DispatchSummary = { processed: 0, sent: 0, failed: 0, skipped: 0 };

  const { data: settings } = await admin.from('store_settings').select('store_name, email').eq('id', 1).maybeSingle();
  const storeName = settings?.store_name ?? 'Barreiras Sex Shop';
  const adminEmailOverride = (process.env.ADMIN_NOTIFICATION_EMAIL ?? '').trim();

  const { data: rows } = await admin
    .from('store_notifications')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: true })
    .limit(limit);

  for (const n of rows ?? []) {
    summary.processed += 1;
    const nowIso = new Date().toISOString();

    if (n.channel === 'email') {
      let recipient = (n.recipient ?? '').trim();
      if (n.template.startsWith('admin_') && adminEmailOverride) recipient = adminEmailOverride;
      if (!recipient || !recipient.includes('@')) {
        await admin.from('store_notifications').update({ status: 'skipped', error: 'Destinatário de e-mail inválido', provider: 'resend' }).eq('id', n.id);
        summary.skipped += 1;
        continue;
      }
      const result = await sendEmail({ to: recipient, subject: n.subject ?? storeName, body: n.body, storeName });
      if (result.error) {
        const skipped = result.error.includes('não configurada');
        await admin
          .from('store_notifications')
          .update({ status: skipped ? 'skipped' : 'failed', provider: 'resend', error: result.error })
          .eq('id', n.id);
        if (skipped) summary.skipped += 1;
        else summary.failed += 1;
      } else {
        await admin
          .from('store_notifications')
          .update({ status: 'sent', provider: 'resend', provider_message_id: result.id, sent_at: nowIso, error: null })
          .eq('id', n.id);
        summary.sent += 1;
      }
      continue;
    }

    if (n.channel === 'whatsapp') {
      const recipient = (n.recipient ?? '').trim();
      if (!recipient) {
        await admin.from('store_notifications').update({ status: 'skipped', error: 'Telefone ausente', provider: 'whatsapp' }).eq('id', n.id);
        summary.skipped += 1;
        continue;
      }
      const result = await sendWhatsApp({ to: recipient, body: n.body });
      if (result.error) {
        const skipped = result.error.includes('não configurados');
        await admin
          .from('store_notifications')
          .update({ status: skipped ? 'skipped' : 'failed', provider: 'whatsapp', error: result.error })
          .eq('id', n.id);
        if (skipped) summary.skipped += 1;
        else summary.failed += 1;
      } else {
        await admin
          .from('store_notifications')
          .update({ status: 'sent', provider: 'whatsapp', provider_message_id: result.id, sent_at: nowIso, error: null })
          .eq('id', n.id);
        summary.sent += 1;
      }
      continue;
    }

    // in_app
    await admin.from('store_notifications').update({ status: 'sent', sent_at: nowIso, provider: 'in_app' }).eq('id', n.id);
    summary.sent += 1;
  }

  return summary;
}
