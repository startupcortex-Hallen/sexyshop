export interface Settings {
  id: number;
  store_name: string;
  tagline: string;
  logo_url: string | null;
  og_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  whatsapp: string | null;
  email: string | null;
  phone: string | null;
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  legal_name: string | null;
  cnpj: string | null;
  address_text: string | null;
  announcement_text: string | null;
  free_shipping_threshold: number;
  pix_discount_percent: number;
  max_installments: number;
  interest_free_installments: number;
  min_installment_value: number;
  low_stock_threshold: number;
  order_expiry_hours: number;
  abandoned_cart_hours: number;
  age_gate_enabled: boolean;
  loyalty_enabled: boolean;
  loyalty_points_per_real: number;
  loyalty_point_value_cents: number;
  ga_measurement_id: string | null;
  meta_pixel_id: string | null;
  updated_at: string;
}

export interface PricingConfig {
  pixDiscountPercent: number;
  maxInstallments: number;
  interestFreeInstallments: number;
  minInstallmentValue: number;
}

export interface CategoryRow {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  position: number;
  is_active: boolean;
  is_featured: boolean;
}

export interface BrandRow {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_active: boolean;
}

export interface BannerRow {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  badge: string | null;
  image_url: string | null;
  mobile_image_url: string | null;
  cta_label: string | null;
  cta_url: string | null;
  placement: 'hero' | 'secondary' | 'strip';
  position: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
}

export interface HomepageSectionRow {
  id: string;
  section_key: string;
  title: string | null;
  subtitle: string | null;
  position: number;
  is_visible: boolean;
  config: Record<string, unknown>;
}

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number;
  image: string | null;
  imageAlt: string;
  categoryName: string;
  categorySlug: string;
  brandName: string | null;
  brandSlug: string | null;
  stockQuantity: number;
  isFeatured: boolean;
  isRecommended: boolean;
  isNew: boolean;
  salesCount: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  variantCount: number;
  defaultVariantId: string | null;
  defaultVariantLabel: string | null;
  installmentText: string | null;
  pixPrice: number | null;
}

export interface VariantDisplay {
  id: string;
  optionType: string;
  optionValue: string;
  label: string;
  price: number;
  basePrice: number;
  compareAtPrice: number | null;
  stockQuantity: number;
  sku: string | null;
  isActive: boolean;
  position: number;
}

export interface ReviewDisplay {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  basePrice: number;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  brandName: string | null;
  sku: string | null;
  stockQuantity: number;
  weightGrams: number;
  isActive: boolean;
  isFeatured: boolean;
  isRecommended: boolean;
  salesCount: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  seoTitle: string | null;
  seoDescription: string | null;
  installmentText: string | null;
  pixPrice: number | null;
  images: { id: string; url: string; alt: string | null; position: number }[];
  variants: VariantDisplay[];
  reviews: ReviewDisplay[];
  related: ProductCardData[];
  complementary: ProductCardData[];
  frequentlyBought: ProductCardData[];
}

export interface ShippingMethodRow {
  id: string;
  name: string;
  description: string | null;
  kind: 'local' | 'pickup' | 'cep_zone';
  base_price: number;
  free_above: number | null;
  min_days: number;
  max_days: number;
  city: string | null;
  state: string | null;
  instructions: string | null;
  is_active: boolean;
  position: number;
}

export interface ShippingZoneRow {
  id: string;
  method_id: string;
  name: string;
  cep_from: string;
  cep_to: string;
  price: number;
  min_days: number;
  max_days: number;
  is_active: boolean;
}

export interface ShippingQuoteOption {
  methodId: string;
  zoneId: string | null;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number;
  isFree: boolean;
  estimate: string;
  kind: 'local' | 'pickup' | 'cep_zone';
  requiresAddress: boolean;
  instructions: string | null;
  minDays: number;
  maxDays: number;
}

export interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percent' | 'fixed' | 'free_shipping';
  discount_value: number;
  min_subtotal: number;
  max_discount: number | null;
  first_purchase_only: boolean;
  starts_at: string | null;
  expires_at: string | null;
  usage_limit: number | null;
  usage_limit_per_customer: number | null;
  used_count: number;
  is_active: boolean;
  customer_id: string | null;
}

export interface OrderItemRow {
  id: number;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  unit_price: number;
  quantity: number;
  total_price: number;
  image_url: string | null;
}

export interface OrderRow {
  id: string;
  order_number: number;
  access_token: string;
  checkout_token: string | null;
  customer_id: string | null;
  user_id: string | null;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'canceled' | 'refunded';
  payment_status: 'pending' | 'paid' | 'failed' | 'canceled' | 'refunded';
  subtotal: number;
  discount_total: number;
  shipping_total: number;
  total: number;
  coupon_code: string | null;
  coupon_id: string | null;
  shipping_method_id: string | null;
  shipping_method_name: string | null;
  shipping_zone_id: string | null;
  shipping_estimate: string | null;
  shipping_address: ShippingAddressSnapshot | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_cpf: string | null;
  notes: string | null;
  tracking_code: string | null;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShippingAddressSnapshot {
  recipient_name: string;
  phone: string | null;
  cep: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
}

export interface PaymentRow {
  id: string;
  order_id: string;
  provider: string;
  status: 'pending' | 'paid' | 'failed' | 'canceled' | 'refunded';
  amount: number;
  paid_amount: number | null;
  installments: number | null;
  capture_method: string | null;
  checkout_url: string | null;
  transaction_nsu: string | null;
  invoice_slug: string | null;
  order_nsu: string | null;
  receipt_url: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface CustomerRow {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  cpf: string | null;
  marketing_consent: boolean;
  loyalty_points: number;
  notes: string | null;
  created_at: string;
}

export interface CartQuoteItem {
  variantId: string;
  productId: string;
  name: string;
  slug: string;
  variantLabel: string;
  image: string | null;
  unitPrice: number;
  compareAtPrice: number | null;
  quantity: number;
  requestedQuantity: number;
  lineTotal: number;
  stockQuantity: number;
  available: boolean;
  adjusted: boolean;
  message: string | null;
}

export interface CartQuote {
  items: CartQuoteItem[];
  subtotal: number;
  discountTotal: number;
  coupon: {
    code: string;
    valid: boolean;
    message: string | null;
    discount: number;
    freeShipping: boolean;
  } | null;
  total: number;
  freeShippingThreshold: number;
  freeShippingRemaining: number;
  freeShippingPercent: number;
  hasIssues: boolean;
  pricing: PricingConfig;
}
