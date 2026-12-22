import { useTranslation } from 'react-i18next';

/**
 * Order shape returned by TheCoins `get-orders`. Copied from the web type
 * (`../atlas/src/type/orders.ts`). Optional fields may be missing on some orders.
 */
export interface OrderItemView {
  id: string;
  product_id?: string;
  name: string;
  quantity: number;
  unit_price: number;
  total_price?: number | null;
  image_url?: string | null;
  sku?: string | null;
}

export interface OrderView {
  id: string;
  order_number?: string | null;
  status: string;
  status_label?: string | null;
  order_type?: 'delivery' | 'pickup' | string;
  customer_name?: string | null;
  customer_phone?: string | null;
  subtotal?: number;
  tax?: number;
  discount?: number;
  total?: number;
  delivery_fee?: number;
  payment_method?: string | null;
  payment_status?: string | null;
  delivery_address?: string | null;
  created_at: string;
  estimated_ready_time?: string | null;
  receipt_url?: string | null;
  receipt_html_url?: string | null;
  items?: OrderItemView[];
}

export type OrderGroup = 'completed' | 'shipping' | 'failed';

/** Tracker steps, in order. Keys match `dashboard.orders.tracker.<key>`. */
export const ORDER_STEPS = ['confirmed', 'shipping', 'outForDelivery', 'delivered'] as const;

const DONE = new Set(['delivered', 'completed']);
const FAILED = new Set(['cancelled', 'failed', 'payment failed', 'refunded', 'partially refunded', 'returned']);
const OUT = new Set(['out for delivery', 'out_for_delivery']);
const SHIPPED = new Set(['shipped', 'ready for pickup']);

/** 0 = failed, 1 = confirmed, 2 = shipping, 3 = out for delivery, 4 = delivered. Same as the web. */
export function orderStep(status: string | null | undefined): number {
  const s = (status ?? '').toLowerCase();
  if (FAILED.has(s)) return 0;
  if (DONE.has(s)) return 4;
  if (OUT.has(s)) return 3;
  if (SHIPPED.has(s)) return 2;
  return 1;
}

export function orderGroup(status: string | null | undefined): OrderGroup {
  const step = orderStep(status);
  if (step === 0) return 'failed';
  if (step === 4) return 'completed';
  return 'shipping';
}

export const formatMoney = (n?: number | null) =>
  (n ?? 0).toLocaleString('en-US', { maximumFractionDigits: 2 });

/** Date formatter that follows the app language, like the web `formatDate`. */
export function useFormatDate() {
  const { i18n } = useTranslation();
  const locale = i18n.language?.startsWith('ar') ? 'ar-EG' : 'en-GB';
  return (value: string | null | undefined, options?: Intl.DateTimeFormatOptions) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(locale, options ?? { day: '2-digit', month: 'short', year: 'numeric' });
  };
}
