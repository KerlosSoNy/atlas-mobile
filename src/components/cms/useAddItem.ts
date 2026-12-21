import { useCallback, useState } from 'react';
import { useAddToCartMutation } from '@/redux/slices/CartSlice';

export type AddState = 'idle' | 'adding' | 'added' | 'error';

/** Adds one or more products to the cart and reports a short-lived status for the button label. */
export function useAddItem() {
  const [addToCart] = useAddToCartMutation();
  const [state, setState] = useState<AddState>('idle');

  const add = useCallback(
    async (items: { product_id: string; modifiers?: unknown; variations?: unknown; quantity?: number }[]) => {
      if (!items.length) return;
      setState('adding');
      try {
        for (const item of items) await addToCart(item as Parameters<typeof addToCart>[0]).unwrap();
        setState('added');
      } catch {
        setState('error');
      }
      setTimeout(() => setState('idle'), 2000);
    },
    [addToCart],
  );

  return { add, state };
}
