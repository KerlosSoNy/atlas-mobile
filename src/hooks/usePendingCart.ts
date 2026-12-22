import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { CartSlice, useAddToCartMutation, useLazyGetCartQuery } from '@/redux/slices/CartSlice';
import { pendingCopyTypes, readPendingCart, restorePendingCart } from '@/lib/pendingCart';
import type { CopyType } from '@/lib/copyType';

/**
 * Copy of the web `usePendingCart` (`components/checkout/OrderConfirmed.tsx`).
 *
 * Once the order has settled (paid, cash on delivery, or failed), TheCoins has emptied the server
 * cart. This refreshes every cart view (badge, cart screen) and adds back the bag lines that were
 * left out of a partial order.
 */
export function usePendingCart(orderId: string, settled: boolean) {
  const dispatch = useDispatch();
  const [waiting, setWaiting] = useState<CopyType[]>([]);
  const [checked, setChecked] = useState(false);
  const [restored, setRestored] = useState(false);
  const [getCart] = useLazyGetCartQuery();
  const [addToCart] = useAddToCartMutation();

  useEffect(() => {
    let cancelled = false;
    readPendingCart().then((pending) => {
      if (cancelled) return;
      setWaiting(pending?.orderId === orderId ? pendingCopyTypes(pending) : []);
      setChecked(true);
    });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  useEffect(() => {
    if (!settled || !checked || restored) return;
    let cancelled = false;
    (async () => {
      if (waiting.length > 0) {
        try {
          const fresh = await getCart(undefined, false).unwrap();
          await restorePendingCart(fresh?.items ?? [], (line) => addToCart(line).unwrap());
        } catch {
          // The lines stay saved; the next visit to this screen tries again.
        }
      }
      // The server cart changed (emptied by the order, maybe refilled above): drop every cached copy.
      dispatch(CartSlice.util.invalidateTags(['Cart']));
      if (!cancelled) setRestored(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [settled, checked, waiting, restored, getCart, addToCart, dispatch]);

  return { waiting, restored };
}
