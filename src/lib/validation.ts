import { z } from 'zod';
import { onlyDigits, slugify } from './utils';

export function isValidCpf(cpf: string): boolean {
  const d = onlyDigits(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (let t = 9; t < 11; t++) {
    let sum = 0;
    for (let i = 0; i < t; i++) sum += Number(d[i]) * (t + 1 - i);
    const digit = ((sum * 10) % 11) % 10;
    if (digit !== Number(d[t])) return false;
  }
  return true;
}

const nullableNumber = z.preprocess((v) => {
  if (v === '' || v === null || v === undefined) return null;
  if (typeof v === 'string') return Number(v.replace(',', '.'));
  return v;
}, z.number().min(0).max(99999999).nullable());

const booleanLike = z.preprocess((v) => v === true || v === 'true' || v === 'on' || v === '1' || v === 1, z.boolean());

const nullableDateTime = z.preprocess((v) => {
  if (v === '' || v === null || v === undefined) return null;
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}, z.string().nullable());

const nullableInt = z.preprocess((v) => {
  if (v === '' || v === null || v === undefined) return null;
  return Number(v);
}, z.number().int().min(0).max(9999999).nullable());

const nullableText = (max: number) =>
  z.preprocess((v) => {
    if (v === null || v === undefined) return null;
    const s = String(v).trim();
    return s === '' ? null : s;
  }, z.string().max(max).nullable());

const slugField = z
  .string()
  .trim()
  .min(2, 'Informe um slug.')
  .max(100, 'Slug muito longo.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use apenas letras minúsculas, números e hífens.')
  .transform((v) => slugify(v));

// ----------------------------- Loja / checkout -----------------------------

export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome completo.').max(120, 'Nome muito longo.'),
  email: z.string().trim().toLowerCase().email('Informe um e-mail válido.').max(160),
  phone: z
    .string()
    .trim()
    .refine((v) => {
      const d = onlyDigits(v);
      return d.length >= 10 && d.length <= 11;
    }, 'Informe um telefone/WhatsApp com DDD.'),
  cpf: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => onlyDigits(v ?? ''))
    .refine((v) => v === '' || isValidCpf(v), 'CPF inválido. Confira os números digitados.'),
  marketing_consent: z.boolean().optional().default(false),
  accept_terms: z
    .boolean()
    .refine((v) => v === true, 'Confirme que você tem 18 anos e aceita os Termos e a Política de Privacidade.'),
});

export const addressSchema = z.object({
  recipient_name: z.string().trim().max(120).optional().nullable(),
  phone: z.string().trim().max(30).optional().nullable(),
  cep: z
    .string()
    .transform((v) => onlyDigits(v))
    .refine((v) => v.length === 8, 'CEP inválido.'),
  street: z.string().trim().min(2, 'Informe o endereço.').max(160),
  number: z.string().trim().min(1, 'Informe o número.').max(20),
  complement: z.string().trim().max(120).optional().nullable(),
  neighborhood: z.string().trim().min(2, 'Informe o bairro.').max(100),
  city: z.string().trim().min(2, 'Informe a cidade.').max(100),
  state: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => /^[A-Z]{2}$/.test(v), 'UF inválida.'),
});

export const cartItemSchema = z.object({
  variant_id: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const checkoutPayloadSchema = z.object({
  checkout_token: z.string().uuid(),
  cart_token: z.string().uuid().optional().nullable(),
  items: z.array(cartItemSchema).min(1, 'Seu carrinho está vazio.').max(50),
  customer: customerSchema,
  address: addressSchema.nullable().optional(),
  shipping_method_id: z.string().uuid('Selecione uma modalidade de entrega.'),
  shipping_zone_id: z.string().uuid().nullable().optional(),
  coupon_code: z.string().trim().max(40).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const quotePayloadSchema = z.object({
  items: z.array(cartItemSchema).max(50).default([]),
  coupon_code: z.string().trim().max(40).optional().nullable(),
  cart_token: z.string().uuid().optional().nullable(),
  contact_email: z.string().trim().email().optional().nullable(),
  marketing_consent: z.boolean().optional().default(false),
});

export const shippingQuotePayloadSchema = z.object({
  cep: z.string().transform((v) => onlyDigits(v)).refine((v) => v.length === 8, 'CEP inválido.'),
  subtotal: z.coerce.number().min(0).max(1000000),
  coupon_free_shipping: z.boolean().optional().default(false),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Informe um e-mail válido.').max(160),
  source: z.string().trim().max(60).optional(),
});

export const reviewSchema = z.object({
  product_id: z.string().uuid(),
  rating: z.coerce.number().int().min(1, 'Escolha de 1 a 5 estrelas.').max(5),
  title: z.string().trim().max(120).optional().nullable(),
  comment: z.string().trim().min(10, 'Escreva um comentário com pelo menos 10 caracteres.').max(2000),
});

// ----------------------------- Administracao -----------------------------

export const adminProductSchema = z.object({
  id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(2, 'Informe o nome do produto.').max(180),
  slug: slugField,
  category_id: z.string().uuid('Selecione uma categoria.'),
  brand_id: z.string().uuid().nullable().optional(),
  short_description: nullableText(400),
  description: nullableText(10000),
  price: z.coerce.number().min(0, 'Preço inválido.').max(999999),
  compare_at_price: nullableNumber,
  sku: nullableText(60),
  weight_grams: z.coerce.number().int().min(1).max(30000).default(500),
  is_active: booleanLike,
  is_featured: booleanLike,
  is_recommended: booleanLike,
  seo_title: nullableText(180),
  seo_description: nullableText(320),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(4, 'URL de imagem inválida.').max(600),
        alt: z.string().trim().max(180).optional().nullable(),
      }),
    )
    .max(8, 'Máximo de 8 imagens por produto.'),
  variants: z
    .array(
      z.object({
        id: z.string().uuid().nullable().optional(),
        option_type: z.string().trim().min(1, 'Informe o tipo de opção.').max(40).default('Opção'),
        option_value: z.string().trim().min(1, 'Informe o valor da opção.').max(80).default('Padrão'),
        price_override: nullableNumber,
        compare_at_override: nullableNumber,
        stock_quantity: z.coerce.number().int().min(0, 'Estoque inválido.').max(100000),
        sku: nullableText(60),
        is_active: booleanLike,
      }),
    )
    .min(1, 'Cadastre ao menos uma variação (ex.: Padrão).')
    .max(40),
});

export const adminCategorySchema = z.object({
  id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(2, 'Informe o nome da categoria.').max(80),
  slug: slugField,
  description: nullableText(600),
  image_url: nullableText(600),
  position: z.coerce.number().int().min(0).max(999).default(0),
  is_active: booleanLike,
  is_featured: booleanLike,
});

export const adminBrandSchema = z.object({
  id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(2, 'Informe o nome da marca.').max(80),
  slug: slugField,
  logo_url: nullableText(600),
  is_active: booleanLike,
});

export const adminCouponSchema = z.object({
  id: z.string().uuid().nullable().optional(),
  code: z
    .string()
    .trim()
    .min(2, 'Informe o código do cupom.')
    .max(40)
    .transform((v) => v.toUpperCase().replace(/\s+/g, '')),
  description: nullableText(200),
  discount_type: z.enum(['percent', 'fixed', 'free_shipping']),
  discount_value: z.coerce.number().min(0).max(100000),
  min_subtotal: z.coerce.number().min(0).max(1000000).default(0),
  max_discount: nullableNumber,
  first_purchase_only: booleanLike,
  starts_at: nullableDateTime,
  expires_at: nullableDateTime,
  usage_limit: nullableInt,
  usage_limit_per_customer: nullableInt,
  is_active: booleanLike,
});

export const adminPromotionSchema = z.object({
  id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(2, 'Informe o título da promoção.').max(120),
  description: nullableText(400),
  category_id: z.string().uuid().nullable().optional(),
  discount_percent: z.coerce.number().min(0.01, 'Desconto deve ser maior que zero.').max(95, 'Desconto máximo de 95%.'),
  starts_at: nullableDateTime,
  ends_at: nullableDateTime,
  is_active: booleanLike,
});

export const adminBannerSchema = z.object({
  id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(2, 'Informe o título do banner.').max(120),
  subtitle: nullableText(300),
  description: nullableText(400),
  badge: nullableText(40),
  image_url: nullableText(600),
  mobile_image_url: nullableText(600),
  cta_label: nullableText(40),
  cta_url: nullableText(300),
  placement: z.enum(['hero', 'secondary', 'strip']),
  position: z.coerce.number().int().min(0).max(999).default(0),
  is_active: booleanLike,
  starts_at: nullableDateTime,
  ends_at: nullableDateTime,
});

export const adminShippingMethodSchema = z.object({
  id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(2, 'Informe o nome da modalidade.').max(80),
  description: nullableText(300),
  kind: z.enum(['local', 'pickup', 'cep_zone']),
  base_price: z.coerce.number().min(0).max(100000).default(0),
  free_above: nullableNumber,
  min_days: z.coerce.number().int().min(0).max(120).default(1),
  max_days: z.coerce.number().int().min(0).max(120).default(5),
  city: nullableText(80),
  state: z.preprocess((v) => {
    const s = String(v ?? '').trim().toUpperCase();
    return s === '' ? null : s;
  }, z.string().max(2).nullable()),
  instructions: nullableText(500),
  is_active: booleanLike,
  position: z.coerce.number().int().min(0).max(999).default(0),
});

export const adminShippingZoneSchema = z
  .object({
    id: z.string().uuid().nullable().optional(),
    method_id: z.string().uuid('Método inválido.'),
    name: z.string().trim().min(2, 'Informe o nome da região.').max(80),
    cep_from: z.string().transform((v) => onlyDigits(v)).refine((v) => v.length === 8, 'CEP inicial inválido.'),
    cep_to: z.string().transform((v) => onlyDigits(v)).refine((v) => v.length === 8, 'CEP final inválido.'),
    price: z.coerce.number().min(0).max(100000),
    min_days: z.coerce.number().int().min(0).max(120).default(2),
    max_days: z.coerce.number().int().min(0).max(120).default(8),
    is_active: booleanLike,
  })
  .refine((data) => data.cep_to >= data.cep_from, { message: 'O CEP final deve ser maior ou igual ao inicial.', path: ['cep_to'] });

export const adminSettingsSchema = z.object({
  store_name: z.string().trim().min(2, 'Informe o nome da loja.').max(80),
  tagline: z.string().trim().min(1, 'Informe a assinatura da marca.').max(80),
  logo_url: nullableText(600),
  og_image_url: nullableText(600),
  seo_title: nullableText(180),
  seo_description: nullableText(320),
  whatsapp: nullableText(30),
  email: nullableText(160),
  phone: nullableText(30),
  instagram: nullableText(200),
  facebook: nullableText(200),
  tiktok: nullableText(200),
  legal_name: nullableText(160),
  cnpj: nullableText(30),
  address_text: nullableText(200),
  announcement_text: nullableText(240),
  free_shipping_threshold: z.coerce.number().min(0).max(1000000),
  pix_discount_percent: z.coerce.number().min(0).max(90),
  max_installments: z.coerce.number().int().min(1).max(12),
  interest_free_installments: z.coerce.number().int().min(1).max(12),
  min_installment_value: z.coerce.number().min(1).max(100000),
  low_stock_threshold: z.coerce.number().int().min(0).max(1000),
  order_expiry_hours: z.coerce.number().int().min(1).max(720),
  abandoned_cart_hours: z.coerce.number().int().min(1).max(720),
  age_gate_enabled: booleanLike,
  loyalty_enabled: booleanLike,
  loyalty_points_per_real: z.coerce.number().min(0).max(100),
  loyalty_point_value_cents: z.coerce.number().int().min(0).max(100000),
  ga_measurement_id: nullableText(40),
  meta_pixel_id: nullableText(40),
});

export const adminSectionSchema = z.object({
  id: z.string().uuid(),
  title: nullableText(160),
  subtitle: nullableText(300),
  position: z.coerce.number().int().min(0).max(999),
  is_visible: booleanLike,
  config: z.string().trim().max(6000).default('{}'),
});

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return 'Dados inválidos.';
  return first.message || 'Dados inválidos.';
}

export type CheckoutPayload = z.infer<typeof checkoutPayloadSchema>;
export type AdminProductInput = z.infer<typeof adminProductSchema>;
