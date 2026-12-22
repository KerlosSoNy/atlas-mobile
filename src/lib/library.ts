/**
 * The customer's e-book library, worked out from their orders — ported from atlas/src/lib/library.ts.
 * A book is in the library when an owned order holds its soft copy.
 */
import { copyTypeFromName, type CopyType } from '@/lib/copyType';

type LibraryOrderItem = {
  product_id?: string;
  menu_item_id?: string;
  modifiers?: unknown;
  variations?: unknown;
};

export type LibraryOrder = {
  status: string;
  payment_status?: string | null;
  created_at: string;
  items?: LibraryOrderItem[];
};

export type LibraryEntry = { productId: string; boughtAt: string };

const NOT_OWNED = new Set(['cancelled', 'failed', 'refunded', 'returned']);

/** Every option `name` in the item's modifiers or variations, however deep. */
function optionNames(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => optionNames(v, out));
  else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.name === 'string') out.push(obj.name);
    Object.values(obj).forEach((v) => {
      if (v && typeof v === 'object') optionNames(v, out);
    });
  }
  return out;
}

/** The copy type an order line was bought as, if it carries one. */
export function orderItemCopyType(item: LibraryOrderItem): CopyType | null {
  for (const name of optionNames([item.modifiers, item.variations])) {
    const type = copyTypeFromName(name);
    if (type) return type;
  }
  return null;
}

/** True when the customer owns what is in this order (paid, or delivered / completed). */
export const ownsOrder = (o: LibraryOrder) =>
  !NOT_OWNED.has(String(o.status)) && (o.payment_status === 'paid' || o.status === 'delivered' || o.status === 'completed');

/** Soft copies the customer owns, newest purchase first, one entry per book. */
export function libraryEntries(orders: LibraryOrder[]): LibraryEntry[] {
  const seen = new Set<string>();
  const entries: LibraryEntry[] = [];
  const owned = orders.filter(ownsOrder).sort((a, b) => b.created_at.localeCompare(a.created_at));
  for (const order of owned) {
    for (const item of order.items ?? []) {
      const productId = item.menu_item_id || item.product_id;
      if (!productId || seen.has(productId) || orderItemCopyType(item) !== 'soft') continue;
      seen.add(productId);
      entries.push({ productId, boughtAt: order.created_at });
    }
  }
  return entries;
}
