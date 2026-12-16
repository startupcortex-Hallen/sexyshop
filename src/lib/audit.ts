import { createAdminClient } from './supabase/admin';

export interface AuditParams {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entity?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}

export async function logAudit(params: AuditParams): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin.from('store_audit_logs').insert({
      actor_id: params.actorId ?? null,
      actor_email: params.actorEmail ?? null,
      action: params.action,
      entity: params.entity ?? null,
      entity_id: params.entityId ?? null,
      details: params.details ?? {},
    });
  } catch {
    // Auditoria nunca deve quebrar o fluxo principal
  }
}
