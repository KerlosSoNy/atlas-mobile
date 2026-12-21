import type { TFunction } from 'i18next';
/** Cart helpers, ported from the web cart drawer (atlas/src/components/cart). */
import type { CartItem } from '@/redux/slices/CartSlice';
import { COPY_TYPES, displayName, getCartItemCopyType, type CopyType } from '@/lib/copyType';

export const formatMoney = (amount: number) => amount.toLocaleString('en-US', { maximumFractionDigits: 2 });

export const cartLineTotal = (line: CartItem) =>
  Number(line.total_price) || Number(line.unit_price || line.price || 0) * line.quantity;

/** Lines of the same product (menu_item_id), in cart order. */
export function groupByProduct(lines: CartItem[]) {
  const map = new Map<string, CartItem[]>();
  for (const line of lines) {
    const key = line.menu_item_id || line.id;
    map.set(key, [...(map.get(key) ?? []), line]);
  }
  return [...map.values()];
}

/** Books in a cart: per product, the largest quantity. */
export const bookCount = (lines: CartItem[]) =>
  groupByProduct(lines).reduce((sum, group) => sum + Math.max(...group.map((l) => l.quantity)), 0);

export type CartSplit = { type: CopyType; lines: CartItem[]; subtotal: number; deliveryFee: number | null; total: number };

/**
 * Soft and hard carts. Soft copies have no delivery. Hard-copy delivery is
 * priced at checkout (null) until the address and zone are known.
 */
export function splitCart(items: CartItem[]): CartSplit[] {
  return COPY_TYPES.map((type) => {
    const lines = items.filter((item) => getCartItemCopyType(item) === type);
    const subtotal = lines.reduce((sum, line) => sum + cartLineTotal(line), 0);
    const deliveryFee = type === 'soft' ? 0 : null;
    return { type, lines, subtotal, deliveryFee, total: subtotal + (deliveryFee ?? 0) };
  }).filter((group) => group.lines.length > 0);
}

/** WhatsApp text the web sends with "Send to parent". */
export function parentMessage(groups: CartSplit[], t: TFunction<"nav", "cartDrawer">) {
  const parts = [t('parentMessage.intro')];
  for (const group of groups) {
    parts.push('', `${t(`typeLabel.${group.type}`)}:`);
    for (const lines of groupByProduct(group.lines)) {
      parts.push(`• ${displayName(lines[0].name)} × ${Math.max(...lines.map((l) => l.quantity))}`);
    }
  }
  const total = groups.reduce((sum, g) => sum + g.total, 0);
  parts.push('', t('parentMessage.total', { amount: formatMoney(total) }));
  return parts.join('\n');
}
