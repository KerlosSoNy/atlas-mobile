import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartItem } from '@/redux/slices/CartSlice';
import { getCartItemCopyType, type CartModifiers, type CopyType } from '@/lib/copyType';

/**
 * Bag lines that wait for a later checkout (port of the web `src/lib/pendingCart.ts`).
 *
 * TheCoins empties the whole server cart when an order is created (or when its online payment
 * completes), even when the order holds only part of the bag. So before a partial checkout the
 * other lines are saved on the device and added back once the order settles (`restorePendingCart`).
 */
export type PendingLine = {
  menu_item_id: string;
  quantity: number;
  copyType: CopyType;
  /** `/cart/add` modifiers: the Copy Type pick, as the cart echoed it in `variations`. */
  modifiers?: CartModifiers;
};

export type PendingCart = { orderId?: string; savedAt: number; lines: PendingLine[] };

const KEY = 'pending_cart';
/** Older leftovers are dropped: the customer has moved on. */
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const lineKey = (l: { menu_item_id: string; copyType: CopyType }) => `${l.menu_item_id}:${l.copyType}`;

export function toPendingLine(item: CartItem): PendingLine {
  const modifiers: CartModifiers = {};
  for (const group of item.variations ?? []) {
    const option = group.options?.[0];
    if (option && group.group_id && option.id) {
      modifiers[group.group_id] = { id: option.id, name: option.name, price_modifier: Number(option.price_modifier) || 0 };
    }
  }
  return {
    menu_item_id: item.menu_item_id,
    quantity: item.quantity,
    copyType: getCartItemCopyType(item),
    ...(Object.keys(modifiers).length ? { modifiers } : {}),
  };
}

export async function readPendingCart(): Promise<PendingCart | null> {
  try {
    const pending = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null') as PendingCart | null;
    if (!pending?.lines?.length || Date.now() - pending.savedAt > MAX_AGE_MS) return null;
    return pending;
  } catch {
    return null;
  }
}

export async function clearPendingCart(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

/** Keeps the lines that are not in the order being placed. Nothing left over clears it. */
export async function savePendingCart(lines: CartItem[]): Promise<void> {
  if (lines.length === 0) return clearPendingCart();
  const pending: PendingCart = { savedAt: Date.now(), lines: lines.map(toPendingLine) };
  await AsyncStorage.setItem(KEY, JSON.stringify(pending));
}

/** Ties the saved lines to the order just created, so its result screen can add them back. */
export async function tagPendingCart(orderId: string): Promise<void> {
  const pending = await readPendingCart();
  if (pending) await AsyncStorage.setItem(KEY, JSON.stringify({ ...pending, orderId }));
}

/** The copy types waiting (e.g. ["soft"] after the hard-copy step). */
export const pendingCopyTypes = (pending: PendingCart | null): CopyType[] => [
  ...new Set((pending?.lines ?? []).map((l) => l.copyType)),
];

/**
 * Adds the saved lines back to the cart, skipping any line the cart already has (same product,
 * same copy type), then forgets them. Returns how many lines were added back.
 */
export async function restorePendingCart(
  cartItems: CartItem[],
  add: (line: { product_id: string; quantity: number; modifiers?: CartModifiers }) => Promise<unknown>,
): Promise<number> {
  const pending = await readPendingCart();
  if (!pending) return 0;
  const inCart = new Set(cartItems.map((i) => lineKey({ menu_item_id: i.menu_item_id, copyType: getCartItemCopyType(i) })));
  const missing = pending.lines.filter((l) => !inCart.has(lineKey(l)));
  for (const line of missing) {
    await add({ product_id: line.menu_item_id, quantity: line.quantity, modifiers: line.modifiers });
  }
  await clearPendingCart();
  return missing.length;
}
