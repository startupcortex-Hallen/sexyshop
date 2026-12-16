'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ActionState } from '@/lib/action-state';
import { assertAdmin } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { translateDataError } from '@/lib/errors';
import { dispatchPendingNotifications } from '@/lib/notifications';
import { getGateway, PaymentGatewayError } from '@/lib/payment';
import { getSettings } from '@/lib/settings';
import {
  adminBannerSchema,
  adminBrandSchema,
  adminCategorySchema,
  adminCouponSchema,
  adminProductSchema,
  adminPromotionSchema,
  adminSectionSchema,
  adminSettingsSchema,
  adminShippingMethodSchema,
  adminShippingZoneSchema,
  formatZodError,
} from '@/lib/validation';
import { slugify } from '@/lib/utils';

function fail(error: string): ActionState {
  return { ok: false, error };
}
function ok(message: string): ActionState {
  return { ok: true, message };
}

const str = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim();
const bool = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return v === 'on' || v === 'true' || v === '1';
};

function revalidateStore() {
  revalidatePath('/', 'layout');
}

// ============================================================
// CATEGORIAS E MARCAS
// ============================================================

export async function upsertCategory(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminCategorySchema.safeParse({
      id: str(fd, 'id') || null,
      name: str(fd, 'name'),
      slug: str(fd, 'slug') || slugify(str(fd, 'name')),
      description: str(fd, 'description'),
      image_url: str(fd, 'image_url'),
      position: str(fd, 'position') || '0',
      is_active: bool(fd, 'is_active'),
      is_featured: bool(fd, 'is_featured'),
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    const payload = {
      name: data.name,
      slug: data.slug,
      description: data.description,
      image_url: data.image_url,
      position: data.position,
      is_active: data.is_active,
      is_featured: data.is_featured,
    };
    if (data.id) {
      const { error } = await admin.from('store_categories').update(payload).eq('id', data.id);
      if (error) return fail(translateDataError(error));
    } else {
      const { error } = await admin.from('store_categories').insert(payload);
      if (error) return fail(translateDataError(error));
    }
    await logAudit({ actorId: user.id, actorEmail: user.email, action: data.id ? 'category_updated' : 'category_created', entity: 'category', entityId: data.id ?? data.slug, details: payload });
    revalidatePath('/admin/categorias');
    revalidateStore();
    return ok(data.id ? 'Categoria atualizada.' : 'Categoria criada.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deleteCategory(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { count } = await admin.from('store_products').select('id', { count: 'exact', head: true }).eq('category_id', id);
    if ((count ?? 0) > 0) return fail(`Não é possível excluir: existem ${count} produto(s) nesta categoria. Mova-os ou desative a categoria.`);
    const { error } = await admin.from('store_categories').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'category_deleted', entity: 'category', entityId: id });
    revalidatePath('/admin/categorias');
    revalidateStore();
    return ok('Categoria excluída.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function upsertBrand(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminBrandSchema.safeParse({
      id: str(fd, 'id') || null,
      name: str(fd, 'name'),
      slug: str(fd, 'slug') || slugify(str(fd, 'name')),
      logo_url: str(fd, 'logo_url'),
      is_active: bool(fd, 'is_active'),
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    const payload = { name: data.name, slug: data.slug, logo_url: data.logo_url, is_active: data.is_active };
    const query = data.id
      ? admin.from('store_brands').update(payload).eq('id', data.id)
      : admin.from('store_brands').insert(payload);
    const { error } = await query;
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: data.id ? 'brand_updated' : 'brand_created', entity: 'brand', entityId: data.id ?? data.slug, details: payload });
    revalidatePath('/admin/marcas');
    revalidateStore();
    return ok(data.id ? 'Marca atualizada.' : 'Marca criada.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deleteBrand(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_brands').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'brand_deleted', entity: 'brand', entityId: id });
    revalidatePath('/admin/marcas');
    revalidateStore();
    return ok('Marca excluída.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

// ============================================================
// PRODUTOS
// ============================================================

export async function saveProduct(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  let savedId: string | null = null;
  let productSlug = '';
  let isNew = false;

  try {
    const { user, admin } = await assertAdmin();

    let raw: unknown;
    try {
      raw = JSON.parse(str(fd, 'payload'));
    } catch {
      return fail('Dados do produto inválidos. Recarregue a página e tente novamente.');
    }
    const parsed = adminProductSchema.safeParse(raw);
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;

    const { data: category } = await admin.from('store_categories').select('id, slug').eq('id', data.category_id).maybeSingle();
    if (!category) return fail('Categoria não encontrada.');
    if (data.brand_id) {
      const { data: brand } = await admin.from('store_brands').select('id').eq('id', data.brand_id).maybeSingle();
      if (!brand) return fail('Marca não encontrada.');
    }

    if (data.slug) {
      const { data: conflict } = await admin.from('store_products').select('id').eq('slug', data.slug).maybeSingle();
      if (conflict && conflict.id !== data.id) return fail('Já existe um produto com este slug. Escolha outro endereço (slug).');
    }

    const productPayload = {
      category_id: data.category_id,
      brand_id: data.brand_id ?? null,
      name: data.name,
      slug: data.slug,
      short_description: data.short_description,
      description: data.description,
      price: data.price,
      compare_at_price: data.compare_at_price,
      sku: data.sku,
      weight_grams: data.weight_grams,
      is_active: data.is_active,
      is_featured: data.is_featured,
      is_recommended: data.is_recommended,
      seo_title: data.seo_title,
      seo_description: data.seo_description,
    };

    isNew = !data.id;
    if (data.id) {
      const { error } = await admin.from('store_products').update(productPayload).eq('id', data.id);
      if (error) return fail(translateDataError(error));
      savedId = data.id;
    } else {
      const { data: created, error } = await admin.from('store_products').insert(productPayload).select('id').single();
      if (error || !created) return fail(translateDataError(error));
      savedId = created.id;
    }
    productSlug = data.slug;

    // Imagens: substitui a galeria pela ordem enviada (primeira = principal)
    await admin.from('store_product_images').delete().eq('product_id', savedId);
    if (data.images.length > 0) {
      const imageRows = data.images.map((image, index) => ({
        product_id: savedId,
        url: image.url,
        alt: image.alt || data.name,
        position: index,
        is_primary: index === 0,
      }));
      const { error: imageError } = await admin.from('store_product_images').insert(imageRows);
      if (imageError) return fail(translateDataError(imageError));
    }

    // Variacoes: atualiza, insere e remove as que nao foram mantidas, registrando movimentos de estoque
    const { data: existingVariants } = await admin
      .from('store_product_variants')
      .select('id, option_type, option_value, stock_quantity, sku')
      .eq('product_id', savedId);
    const existingMap = new Map((existingVariants ?? []).map((v: any) => [v.id, v]));
    const keptIds: string[] = [];

    for (let index = 0; index < data.variants.length; index++) {
      const variant = data.variants[index];
      const row = {
        product_id: savedId,
        option_type: variant.option_type || 'Opção',
        option_value: variant.option_value || 'Padrão',
        price_override: variant.price_override,
        compare_at_override: variant.compare_at_override,
        stock_quantity: variant.stock_quantity,
        sku: variant.sku,
        is_active: variant.is_active,
        position: index,
      };
      if (variant.id && existingMap.has(variant.id)) {
        const old = existingMap.get(variant.id) as any;
        const { error } = await admin.from('store_product_variants').update(row).eq('id', variant.id);
        if (error) return fail(translateDataError(error));
        keptIds.push(variant.id);
        const delta = variant.stock_quantity - Number(old.stock_quantity ?? 0);
        if (delta !== 0) {
          await admin.from('store_inventory_movements').insert({
            product_id: savedId,
            variant_id: variant.id,
            delta,
            reason: 'adjustment',
            note: 'Ajuste manual de estoque no painel',
            created_by: user.id,
          });
        }
      } else {
        const { data: inserted, error } = await admin.from('store_product_variants').insert(row).select('id').single();
        if (error || !inserted) return fail(translateDataError(error));
        keptIds.push(inserted.id);
        if (variant.stock_quantity > 0) {
          await admin.from('store_inventory_movements').insert({
            product_id: savedId,
            variant_id: inserted.id,
            delta: variant.stock_quantity,
            reason: 'restock',
            note: 'Cadastro de variação no painel',
            created_by: user.id,
          });
        }
      }
    }

    const toDelete = (existingVariants ?? []).map((v: any) => v.id).filter((id: string) => !keptIds.includes(id));
    if (toDelete.length > 0) {
      const { error: deleteError } = await admin.from('store_product_variants').delete().in('id', toDelete);
      if (deleteError) return fail(translateDataError(deleteError));
    }

    await logAudit({
      actorId: user.id,
      actorEmail: user.email,
      action: isNew ? 'product_created' : 'product_updated',
      entity: 'product',
      entityId: savedId ?? undefined,
      details: { name: data.name, slug: data.slug, price: data.price, variants: data.variants.length, images: data.images.length },
    });
  } catch (err) {
    return fail(translateDataError(err));
  }

  revalidatePath('/admin/produtos');
  if (savedId) revalidatePath(`/admin/produtos/${savedId}`);
  revalidateStore();
  if (isNew && savedId) redirect(`/admin/produtos/${savedId}?novo=1`);
  return ok(`Produto "${productSlug}" salvo com sucesso.`);
}

export async function deleteProduct(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { data: product } = await admin.from('store_products').select('name, slug').eq('id', id).maybeSingle();
    if (!product) return fail('Produto não encontrado.');
    const { error } = await admin.from('store_products').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'product_deleted', entity: 'product', entityId: id, details: { name: product.name, slug: product.slug } });
    revalidatePath('/admin/produtos');
    revalidateStore();
    return ok('Produto excluído.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

// ============================================================
// PEDIDOS
// ============================================================

export async function updateOrderStatus(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const orderId = str(fd, 'order_id');
    const newStatus = str(fd, 'new_status');
    const trackingCode = str(fd, 'tracking_code');
    if (!orderId) return fail('Pedido inválido.');
    if (!['processing', 'shipped', 'delivered'].includes(newStatus)) return fail('Status inválido.');

    const { data: order } = await admin.from('store_orders').select('*').eq('id', orderId).maybeSingle();
    if (!order) return fail('Pedido não encontrado.');

    const allowed: Record<string, string[]> = { paid: ['processing'], processing: ['shipped'], shipped: ['delivered'] };
    if (!(allowed[order.status] ?? []).includes(newStatus)) {
      return fail('Transição de status não permitida para este pedido.');
    }

    const patch: Record<string, unknown> = { status: newStatus };
    if (newStatus === 'shipped') {
      patch.shipped_at = new Date().toISOString();
      if (trackingCode) patch.tracking_code = trackingCode;
    }
    if (newStatus === 'delivered') patch.delivered_at = new Date().toISOString();

    const { error } = await admin.from('store_orders').update(patch).eq('id', orderId);
    if (error) return fail(translateDataError(error));

    const settings = await getSettings();
    const firstName = String(order.customer_name ?? '').split(' ')[0] || 'cliente';
    let subject = '';
    let body = '';
    if (newStatus === 'shipped') {
      subject = `Seu pedido #${order.order_number} foi enviado`;
      body =
        `Oi, ${firstName}!\n\nSeu pedido #${order.order_number} saiu para entrega em embalagem neutra.` +
        (trackingCode ? `\nCódigo de rastreio: ${trackingCode}.` : '') +
        (order.shipping_estimate ? `\nPrazo estimado: ${order.shipping_estimate}.` : '') +
        `\n\nQualquer dúvida, fale com a gente pelo WhatsApp.\n\nEquipe ${settings.store_name}`;
    } else if (newStatus === 'delivered') {
      subject = `Pedido #${order.order_number} entregue`;
      body = `Oi, ${firstName}!\n\nSeu pedido #${order.order_number} foi entregue. Esperamos que você goste!\n\nSe puder, avalie os produtos no site. Sua opinião ajuda outras pessoas.\n\nEquipe ${settings.store_name}`;
    }

    if (subject) {
      await admin.from('store_notifications').insert({
        customer_id: order.customer_id,
        order_id: order.id,
        channel: 'email',
        template: newStatus === 'shipped' ? 'order_shipped' : 'order_delivered',
        recipient: order.customer_email,
        subject,
        body,
        metadata: { order_number: order.order_number, tracking_code: trackingCode || null },
      });
    }

    await logAudit({
      actorId: user.id,
      actorEmail: user.email,
      action: 'order_status_updated',
      entity: 'order',
      entityId: order.id,
      details: { order_number: order.order_number, from: order.status, to: newStatus, tracking_code: trackingCode || null },
    });
    revalidatePath('/admin/pedidos');
    revalidatePath(`/admin/pedidos/${order.id}`);
    revalidateStore();
    return ok(`Pedido #${order.order_number} atualizado para "${newStatus}".`);
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function cancelOrderAction(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const orderId = str(fd, 'order_id');
    const reason = str(fd, 'reason');
    const refunded = bool(fd, 'refund_confirmed');
    if (!orderId) return fail('Pedido inválido.');
    const { data, error } = await admin.rpc('store_cancel_order', {
      p_order_id: orderId,
      p_reason: reason || 'Cancelado pelo painel administrativo',
      p_refunded: refunded,
      p_actor: user.id,
      p_actor_email: user.email,
    });
    if (error) return fail(translateDataError(error));
    const result = data as { status?: string; order_number?: number } | null;
    revalidatePath('/admin/pedidos');
    revalidatePath(`/admin/pedidos/${orderId}`);
    revalidateStore();
    return ok(
      result?.status === 'refunded'
        ? `Pedido #${result.order_number} cancelado e estorno registrado. Estoque devolvido.`
        : `Pedido #${result?.order_number ?? ''} cancelado. Estoque devolvido.`,
    );
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function reconcilePaymentAction(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const orderId = str(fd, 'order_id');
    const transactionNsu = str(fd, 'transaction_nsu');
    const slug = str(fd, 'slug');
    if (!orderId || !transactionNsu || !slug) return fail('Informe transaction_nsu e slug para conciliar.');

    const { data: order } = await admin.from('store_orders').select('id, order_number, status, payment_status').eq('id', orderId).maybeSingle();
    if (!order) return fail('Pedido não encontrado.');
    if (order.payment_status === 'paid') return ok('Este pedido já está confirmado como pago.');

    const gateway = getGateway('infinitepay');
    if (!gateway.isConfigured()) return fail('InfinitePay não configurada neste ambiente.');

    let check;
    try {
      check = await gateway.checkPayment({ orderNsu: String(order.order_number), transactionNsu, slug });
    } catch (err) {
      return fail(err instanceof PaymentGatewayError ? `Falha na consulta: ${err.message}` : 'Falha ao consultar a InfinitePay.');
    }
    if (!check.paid) {
      await logAudit({ actorId: user.id, actorEmail: user.email, action: 'payment_reconcile_not_paid', entity: 'order', entityId: order.id, details: { transaction_nsu: transactionNsu, slug, raw: check.raw } });
      return fail('O payment_check não confirmou o pagamento. Confira os dados do comprovante na InfinitePay.');
    }

    const rpc = await admin.rpc('store_confirm_order_payment', {
      p_order_nsu: String(order.order_number),
      p_provider: gateway.id,
      p_transaction_nsu: transactionNsu,
      p_invoice_slug: slug,
      p_paid_amount: check.paidAmountCents !== null ? check.paidAmountCents / 100 : null,
      p_amount: check.amountCents !== null ? check.amountCents / 100 : null,
      p_installments: check.installments !== null ? Math.round(check.installments) : null,
      p_capture_method: check.captureMethod,
      p_receipt_url: null,
      p_raw: { source: 'admin_reconcile', actor: user.email, raw: check.raw },
    });
    if (rpc.error) return fail(translateDataError(rpc.error));
    const result = rpc.data as { status?: string } | null;
    revalidatePath('/admin/pedidos');
    revalidatePath(`/admin/pedidos/${order.id}`);
    revalidateStore();
    if (result?.status === 'canceled_order') return fail('O pagamento existe, mas o pedido está cancelado. Avalie o estorno na InfinitePay.');
    return ok(`Pagamento do pedido #${order.order_number} confirmado via payment_check.`);
  } catch (err) {
    return fail(translateDataError(err));
  }
}

// ============================================================
// CUPONS, PROMOCOES, BANNERS
// ============================================================

export async function upsertCoupon(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminCouponSchema.safeParse({
      id: str(fd, 'id') || null,
      code: str(fd, 'code'),
      description: str(fd, 'description'),
      discount_type: str(fd, 'discount_type'),
      discount_value: str(fd, 'discount_value') || '0',
      min_subtotal: str(fd, 'min_subtotal') || '0',
      max_discount: str(fd, 'max_discount'),
      first_purchase_only: bool(fd, 'first_purchase_only'),
      starts_at: str(fd, 'starts_at'),
      expires_at: str(fd, 'expires_at'),
      usage_limit: str(fd, 'usage_limit'),
      usage_limit_per_customer: str(fd, 'usage_limit_per_customer'),
      is_active: bool(fd, 'is_active'),
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    if (data.discount_type === 'percent' && (data.discount_value <= 0 || data.discount_value > 100)) {
      return fail('Para cupom percentual, informe um desconto entre 0,01% e 100%.');
    }
    if (data.discount_type === 'fixed' && data.discount_value <= 0) {
      return fail('Para cupom de valor fixo, informe um valor maior que zero.');
    }
    if (data.starts_at && data.expires_at && new Date(data.expires_at) <= new Date(data.starts_at)) {
      return fail('A data de expiração deve ser posterior ao início.');
    }

    const payload = {
      code: data.code,
      description: data.description,
      discount_type: data.discount_type,
      discount_value: data.discount_type === 'free_shipping' ? 0 : data.discount_value,
      min_subtotal: data.min_subtotal,
      max_discount: data.discount_type === 'percent' ? data.max_discount : null,
      first_purchase_only: data.first_purchase_only,
      starts_at: data.starts_at,
      expires_at: data.expires_at,
      usage_limit: data.usage_limit,
      usage_limit_per_customer: data.usage_limit_per_customer,
      is_active: data.is_active,
    };

    const query = data.id ? admin.from('store_coupons').update(payload).eq('id', data.id) : admin.from('store_coupons').insert(payload);
    const { error } = await query;
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: data.id ? 'coupon_updated' : 'coupon_created', entity: 'coupon', entityId: data.id ?? data.code, details: payload });
    revalidatePath('/admin/cupons');
    return ok(data.id ? 'Cupom atualizado.' : 'Cupom criado.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deleteCoupon(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { data: coupon } = await admin.from('store_coupons').select('customer_id, code').eq('id', id).maybeSingle();
    if (coupon?.customer_id) return fail('Cupons de fidelidade emitidos a clientes não podem ser excluídos. Desative-os se necessário.');
    const { error } = await admin.from('store_coupons').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'coupon_deleted', entity: 'coupon', entityId: id });
    revalidatePath('/admin/cupons');
    return ok('Cupom excluído.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function upsertPromotion(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminPromotionSchema.safeParse({
      id: str(fd, 'id') || null,
      title: str(fd, 'title'),
      description: str(fd, 'description'),
      category_id: str(fd, 'category_id') || null,
      discount_percent: str(fd, 'discount_percent'),
      starts_at: str(fd, 'starts_at'),
      ends_at: str(fd, 'ends_at'),
      is_active: bool(fd, 'is_active'),
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    if (data.starts_at && data.ends_at && new Date(data.ends_at) <= new Date(data.starts_at)) return fail('A data de término deve ser posterior ao início.');
    const payload = {
      title: data.title,
      description: data.description,
      category_id: data.category_id ?? null,
      discount_percent: data.discount_percent,
      starts_at: data.starts_at,
      ends_at: data.ends_at,
      is_active: data.is_active,
    };
    const query = data.id ? admin.from('store_promotions').update(payload).eq('id', data.id) : admin.from('store_promotions').insert(payload);
    const { error } = await query;
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: data.id ? 'promotion_updated' : 'promotion_created', entity: 'promotion', entityId: data.id ?? undefined, details: payload });
    revalidatePath('/admin/promocoes');
    revalidateStore();
    return ok(data.id ? 'Promoção atualizada.' : 'Promoção criada.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deletePromotion(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_promotions').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'promotion_deleted', entity: 'promotion', entityId: id });
    revalidatePath('/admin/promocoes');
    revalidateStore();
    return ok('Promoção excluída.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function upsertBanner(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminBannerSchema.safeParse({
      id: str(fd, 'id') || null,
      title: str(fd, 'title'),
      subtitle: str(fd, 'subtitle'),
      description: str(fd, 'description'),
      badge: str(fd, 'badge'),
      image_url: str(fd, 'image_url'),
      mobile_image_url: str(fd, 'mobile_image_url'),
      cta_label: str(fd, 'cta_label'),
      cta_url: str(fd, 'cta_url'),
      placement: str(fd, 'placement'),
      position: str(fd, 'position') || '0',
      is_active: bool(fd, 'is_active'),
      starts_at: str(fd, 'starts_at'),
      ends_at: str(fd, 'ends_at'),
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    const payload = {
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      badge: data.badge,
      image_url: data.image_url,
      mobile_image_url: data.mobile_image_url,
      cta_label: data.cta_label,
      cta_url: data.cta_url,
      placement: data.placement,
      position: data.position,
      is_active: data.is_active,
      starts_at: data.starts_at,
      ends_at: data.ends_at,
    };
    const query = data.id ? admin.from('store_banners').update(payload).eq('id', data.id) : admin.from('store_banners').insert(payload);
    const { error } = await query;
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: data.id ? 'banner_updated' : 'banner_created', entity: 'banner', entityId: data.id ?? undefined, details: { title: data.title, placement: data.placement } });
    revalidatePath('/admin/banners');
    revalidateStore();
    return ok(data.id ? 'Banner atualizado.' : 'Banner criado.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deleteBanner(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_banners').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'banner_deleted', entity: 'banner', entityId: id });
    revalidatePath('/admin/banners');
    revalidateStore();
    return ok('Banner excluído.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

// ============================================================
// ENTREGAS
// ============================================================

export async function upsertShippingMethod(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminShippingMethodSchema.safeParse({
      id: str(fd, 'id') || null,
      name: str(fd, 'name'),
      description: str(fd, 'description'),
      kind: str(fd, 'kind'),
      base_price: str(fd, 'base_price') || '0',
      free_above: str(fd, 'free_above'),
      min_days: str(fd, 'min_days') || '1',
      max_days: str(fd, 'max_days') || '5',
      city: str(fd, 'city'),
      state: str(fd, 'state'),
      instructions: str(fd, 'instructions'),
      is_active: bool(fd, 'is_active'),
      position: str(fd, 'position') || '0',
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    if (data.max_days < data.min_days) return fail('O prazo máximo deve ser maior ou igual ao mínimo.');
    const payload = {
      name: data.name,
      description: data.description,
      kind: data.kind,
      base_price: data.kind === 'cep_zone' ? 0 : data.base_price,
      free_above: data.free_above,
      min_days: data.min_days,
      max_days: data.max_days,
      city: data.kind === 'local' ? data.city : null,
      state: data.kind === 'local' ? data.state : null,
      instructions: data.instructions,
      is_active: data.is_active,
      position: data.position,
    };
    const query = data.id ? admin.from('store_shipping_methods').update(payload).eq('id', data.id) : admin.from('store_shipping_methods').insert(payload);
    const { error } = await query;
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: data.id ? 'shipping_method_updated' : 'shipping_method_created', entity: 'shipping_method', entityId: data.id ?? undefined, details: payload });
    revalidatePath('/admin/entregas');
    revalidateStore();
    return ok(data.id ? 'Modalidade atualizada.' : 'Modalidade criada.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deleteShippingMethod(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_shipping_methods').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'shipping_method_deleted', entity: 'shipping_method', entityId: id });
    revalidatePath('/admin/entregas');
    revalidateStore();
    return ok('Modalidade excluída.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function upsertShippingZone(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminShippingZoneSchema.safeParse({
      id: str(fd, 'id') || null,
      method_id: str(fd, 'method_id'),
      name: str(fd, 'name'),
      cep_from: str(fd, 'cep_from'),
      cep_to: str(fd, 'cep_to'),
      price: str(fd, 'price'),
      min_days: str(fd, 'min_days') || '2',
      max_days: str(fd, 'max_days') || '8',
      is_active: bool(fd, 'is_active'),
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    if (data.max_days < data.min_days) return fail('O prazo máximo deve ser maior ou igual ao mínimo.');
    const payload = {
      method_id: data.method_id,
      name: data.name,
      cep_from: data.cep_from,
      cep_to: data.cep_to,
      price: data.price,
      min_days: data.min_days,
      max_days: data.max_days,
      is_active: data.is_active,
    };
    const query = data.id ? admin.from('store_shipping_zones').update(payload).eq('id', data.id) : admin.from('store_shipping_zones').insert(payload);
    const { error } = await query;
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: data.id ? 'shipping_zone_updated' : 'shipping_zone_created', entity: 'shipping_zone', entityId: data.id ?? undefined, details: payload });
    revalidatePath('/admin/entregas');
    return ok(data.id ? 'Região atualizada.' : 'Região criada.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deleteShippingZone(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_shipping_zones').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'shipping_zone_deleted', entity: 'shipping_zone', entityId: id });
    revalidatePath('/admin/entregas');
    return ok('Região excluída.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

// ============================================================
// CONFIGURACOES E HOMEPAGE
// ============================================================

const SETTINGS_KEYS = [
  'store_name', 'tagline', 'logo_url', 'og_image_url', 'seo_title', 'seo_description', 'whatsapp', 'email', 'phone',
  'instagram', 'facebook', 'tiktok', 'legal_name', 'cnpj', 'address_text', 'announcement_text',
  'free_shipping_threshold', 'pix_discount_percent', 'max_installments', 'interest_free_installments',
  'min_installment_value', 'low_stock_threshold', 'order_expiry_hours', 'abandoned_cart_hours',
  'age_gate_enabled', 'loyalty_enabled', 'loyalty_points_per_real', 'loyalty_point_value_cents',
  'ga_measurement_id', 'meta_pixel_id',
] as const;

const SETTINGS_BOOL_KEYS = new Set(['age_gate_enabled', 'loyalty_enabled']);

export async function updateSettings(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const raw: Record<string, unknown> = {};
    for (const key of SETTINGS_KEYS) {
      raw[key] = SETTINGS_BOOL_KEYS.has(key) ? bool(fd, key) : str(fd, key);
    }
    const parsed = adminSettingsSchema.safeParse(raw);
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    if (data.max_installments < data.interest_free_installments) return fail('O máximo de parcelas sem juros não pode ser maior que o total de parcelas.');

    const { error } = await admin.from('store_settings').update(data).eq('id', 1);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'settings_updated', entity: 'settings', entityId: '1', details: { store_name: data.store_name, free_shipping_threshold: data.free_shipping_threshold, pix_discount_percent: data.pix_discount_percent } });
    revalidatePath('/admin/configuracoes');
    revalidateStore();
    return ok('Configurações salvas com sucesso.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function updateHomepageSection(_prev: ActionState | null, fd: FormData): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const parsed = adminSectionSchema.safeParse({
      id: str(fd, 'id'),
      title: str(fd, 'title'),
      subtitle: str(fd, 'subtitle'),
      position: str(fd, 'position') || '0',
      is_visible: bool(fd, 'is_visible'),
      config: str(fd, 'config') || '{}',
    });
    if (!parsed.success) return fail(formatZodError(parsed.error));
    const data = parsed.data;
    let config: Record<string, unknown>;
    try {
      const parsedConfig = JSON.parse(data.config || '{}');
      if (!parsedConfig || typeof parsedConfig !== 'object' || Array.isArray(parsedConfig)) throw new Error('invalid');
      config = parsedConfig as Record<string, unknown>;
    } catch {
      return fail('A configuração avançada deve ser um objeto JSON válido. Ex.: {"limit": 8}');
    }
    const { error } = await admin
      .from('store_homepage_sections')
      .update({ title: data.title, subtitle: data.subtitle, position: data.position, is_visible: data.is_visible, config })
      .eq('id', data.id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'homepage_section_updated', entity: 'homepage_section', entityId: data.id, details: { title: data.title, position: data.position, is_visible: data.is_visible } });
    revalidatePath('/admin/home');
    revalidateStore();
    return ok('Seção atualizada.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

// ============================================================
// AVALIACOES E NOTIFICACOES
// ============================================================

export async function setReviewApproval(id: string, approved: boolean): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_reviews').update({ is_approved: approved }).eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: approved ? 'review_approved' : 'review_rejected', entity: 'review', entityId: id });
    revalidatePath('/admin/avaliacoes');
    revalidateStore();
    return ok(approved ? 'Avaliação aprovada e publicada.' : 'Avaliação despublicada.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function deleteReview(id: string): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_reviews').delete().eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'review_deleted', entity: 'review', entityId: id });
    revalidatePath('/admin/avaliacoes');
    revalidateStore();
    return ok('Avaliação excluída.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function processNotificationsAction(): Promise<ActionState> {
  try {
    const { user } = await assertAdmin();
    const summary = await dispatchPendingNotifications(50);
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'notifications_processed', entity: 'notification', details: { ...summary } });
    revalidatePath('/admin/notificacoes');
    return ok(`Fila processada: ${summary.sent} enviada(s), ${summary.failed} falha(s), ${summary.skipped} ignorada(s) por falta de provedor configurado.`);
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function retryNotificationAction(id: number): Promise<ActionState> {
  try {
    const { user, admin } = await assertAdmin();
    const { error } = await admin.from('store_notifications').update({ status: 'pending', error: null }).eq('id', id);
    if (error) return fail(translateDataError(error));
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'notification_requeued', entity: 'notification', entityId: String(id) });
    revalidatePath('/admin/notificacoes');
    return ok('Notificação recolocada na fila.');
  } catch (err) {
    return fail(translateDataError(err));
  }
}

export async function runAutomationsAction(): Promise<ActionState> {
  try {
    const { user } = await assertAdmin();
    const { runAutomations } = await import('@/lib/automations');
    const summary = await runAutomations();
    await logAudit({ actorId: user.id, actorEmail: user.email, action: 'automations_run', entity: 'system', details: { expiredOrders: summary.expiredOrders, abandonedCartReminders: summary.abandonedCartReminders, lowStockAlerts: summary.lowStockAlerts, notifications: summary.notifications, errors: summary.errors.slice(0, 5) } });
    revalidatePath('/admin/notificacoes');
    revalidatePath('/admin/pedidos');
    revalidateStore();
    return ok(
      `Automações executadas: ${summary.expiredOrders} pedido(s) expirado(s), ${summary.abandonedCartReminders} lembrete(s) de carrinho, ${summary.lowStockAlerts} alerta(s) de estoque, ${summary.notifications.sent} notificação(ões) enviada(s).` +
        (summary.errors.length > 0 ? ` Avisos: ${summary.errors.slice(0, 2).join(' | ')}` : ''),
    );
  } catch (err) {
    return fail(translateDataError(err));
  }
}
