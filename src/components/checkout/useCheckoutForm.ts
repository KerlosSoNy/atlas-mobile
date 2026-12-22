import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import type { CartItem, CartResponse } from '@/redux/slices/CartSlice';
import { useDispatch } from 'react-redux';
import { CartSlice, useCalculateShippingMutation } from '@/redux/slices/CartSlice';
import { useCreateOrderMutation } from '@/redux/slices/OrderSlice';
import { useCreatePaymentMutation } from '@/redux/slices/PaymentSlice';
import type { PaymentMethod } from '@/redux/slices/PaymentSlice';
import type { Address, DeliveryCity } from '@/types';
import { getCartItemCopyType, type CopyType } from '@/lib/copyType';
import { splitCart } from '@/lib/cart';
import { sortedCities, subZonesOf } from '@/lib/delivery';
import { isValidPhone, toE164 } from '@/lib/phone';
import { clearPendingCart, savePendingCart, tagPendingCart } from '@/lib/pendingCart';

export type CheckoutMode = 'delivery' | 'digital' | 'both';
export type ToastState = { message: string; type: 'success' | 'error' } | null;

export const isOnlineMethod = (type: string) => type !== 'cod';

/** Web `checkoutMode`: soft + hard → both, soft only → digital, else delivery. */
export function checkoutMode(items: CartItem[]): CheckoutMode {
  const types = new Set(items.map(getCartItemCopyType));
  if (types.has('soft') && types.has('hard')) return 'both';
  return types.has('soft') ? 'digital' : 'delivery';
}

export type CheckoutValues = {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  discount: number;
  shipping: number | null;
  subtotal: number;
  tax: number;
  total: number;
  coupon_code: string | null;
  items: CartItem[];
  payment_method: string;
  order_type: 'delivery' | 'pickup';
  branch_id: string | null;
  delivery_address: string;
  delivery_zone_id: string | null;
  delivery_sub_zone_id: string | null;
  admin_fee_percent: number | null;
  blockitems: string[];
  address: { id?: string; delivery_zone_id: string | null; delivery_sub_zone_id: string | null } | null;
  address_mode: 'saved' | 'new';
  auto_signin: boolean;
  ebook_terms: boolean;
};

type Input = {
  cart: CartResponse;
  items: CartItem[];
  methods: PaymentMethod[];
  cities: DeliveryCity[];
  addresses: Address[];
  pickupBranchId: string | null;
  authenticated: boolean;
  profile?: { name: string; email: string; phone: string };
  refetchCart: () => void;
};

/** Mobile port of the web `useCheckout` + `useAtlasCheckout` + `checkoutSubmitHandler`. */
export function useCheckoutForm({ cart, items, methods: allMethods, cities, addresses, pickupBranchId, authenticated, profile, refetchCart }: Input) {
  const { t } = useTranslation('checkout');
  const { t: tCart } = useTranslation('cart');
  const router = useRouter();
  const [calculateShipping] = useCalculateShippingMutation();
  const [createOrder] = useCreateOrderMutation();
  const [createPayment] = useCreatePaymentMutation();
  const dispatch = useDispatch();
  const [toast, setToast] = useState<ToastState>(null);
  const [calculating, setCalculating] = useState(false);

  const mode = checkoutMode(items);
  const needsDelivery = mode !== 'digital';
  const methods = useMemo(
    () => allMethods.filter((m) => mode === 'delivery' || isOnlineMethod(m.type)),
    [allMethods, mode],
  );
  const cityList = useMemo(() => sortedCities(cities), [cities]);

  const isSubset = items.length !== cart.items.length;
  const subset = splitCart(items)[0];
  // Default address first; otherwise the first saved one (web `useCheckout`).
  const defaultAddress = addresses.find((a) => a.is_default) ?? addresses[0];

  const initialValues: CheckoutValues = {
    customer_name: profile?.name || '',
    customer_email: profile?.email || '',
    customer_phone: toE164(profile?.phone || ''),
    discount: isSubset ? 0 : Number(cart.cart.discount) || 0,
    shipping: null,
    subtotal: isSubset ? subset?.subtotal ?? 0 : Number(cart.cart.subtotal) || 0,
    tax: isSubset ? 0 : Number(cart.cart.tax) || 0,
    total: isSubset ? subset?.subtotal ?? 0 : Number(cart.cart.total) || 0,
    coupon_code: null,
    items,
    payment_method: methods.length === 1 ? methods[0].type : '',
    order_type: needsDelivery ? 'delivery' : 'pickup',
    branch_id: needsDelivery ? null : pickupBranchId,
    delivery_address: '',
    delivery_zone_id: null,
    delivery_sub_zone_id: null,
    admin_fee_percent: null,
    blockitems: [],
    address: {
      id: defaultAddress?.id,
      delivery_zone_id: defaultAddress?.delivery_zone_id || null,
      delivery_sub_zone_id: defaultAddress?.delivery_sub_zone_id || null,
    },
    address_mode: defaultAddress?.id ? 'saved' : 'new',
    auto_signin: authenticated,
    ebook_terms: false,
  };

  const newAddress = (v: { address_mode?: string }) => needsDelivery && v.address_mode === 'new';
  const validationSchema = Yup.object({
    customer_name: Yup.string().trim().min(2, t('errors.name')).required(t('errors.name')),
    customer_phone: Yup.string().required(t('errors.phone')).test('phone', t('errors.phone'), (v) => isValidPhone(v)),
    payment_method: Yup.string().oneOf(methods.map((m) => m.type), t('errors.payment')).required(t('errors.payment')),
    delivery_address: Yup.string().when('address_mode', {
      is: (m: string) => newAddress({ address_mode: m }),
      then: (s) => s.trim().min(5, t('errors.address')).required(t('errors.address')),
    }),
    delivery_zone_id: Yup.string().nullable().when('address_mode', {
      is: (m: string) => newAddress({ address_mode: m }),
      then: (s) => s.required(t('errors.city')),
    }),
    delivery_sub_zone_id: Yup.string().nullable().test('zone', t('errors.zone'), function (v) {
      const { address_mode, delivery_zone_id } = this.parent as CheckoutValues;
      if (!newAddress({ address_mode })) return true;
      const city = cityList.find((c) => c.zone_id === delivery_zone_id);
      return subZonesOf(city).length === 0 || !!v;
    }),
    branch_id: Yup.string().nullable().test('branch', t('errors.digitalUnavailable'), (v) => needsDelivery || !!v),
    auto_signin: Yup.boolean().oneOf([true], t('errors.consent')),
    ebook_terms: Yup.boolean().test('terms', t('errors.terms'), (v) => mode === 'delivery' || v === true),
  });

  const deliveryAddress = (v: CheckoutValues) => {
    if (v.order_type !== 'delivery') return null;
    if (v.address_mode === 'new' || !v.address?.id) {
      return { delivery_address: v.delivery_address, delivery_zone_id: v.delivery_zone_id, delivery_sub_zone_id: v.delivery_sub_zone_id || null };
    }
    return {
      address_id: v.address.id,
      delivery_address: v.address.id,
      delivery_zone_id: v.address.delivery_zone_id,
      delivery_sub_zone_id: v.address.delivery_sub_zone_id,
    };
  };

  const grandTotalOf = (v: CheckoutValues) => v.subtotal - v.discount + (v.shipping ?? 0) + v.tax;

  const submit = async (values: CheckoutValues) => {
    const grandTotal = grandTotalOf(values);
    try {
      // Same as the web: TheCoins empties the whole cart on an order, so keep the lines left out of it.
      await savePendingCart(cart.items.filter((i) => !items.includes(i)));
      const orderRes = await createOrder({ ...values, ...deliveryAddress(values) });
      const order = orderRes.data as { success?: boolean; order_id?: string } | undefined;
      if (!order?.success || !order.order_id) {
        await clearPendingCart();
        const err = (orderRes.error as { data?: { error?: string } } | undefined)?.data?.error;
        setToast({ message: err || tCart('toasts.orderCreationFailed'), type: 'error' });
        return;
      }
      const order_id = order.order_id;
      await tagPendingCart(order_id);
      const paymentRes = await createPayment({
        amount: grandTotal,
        method: values.payment_method,
        order_id,
        customer_email: profile?.email || '',
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        items: values.items,
      });
      const pay = paymentRes.data as
        | { success?: boolean; payment_id?: string; provider_type?: string; status?: string; checkout_url?: string; redirect_url?: string; message?: string; payment_info?: Record<string, unknown> }
        | undefined;
      refetchCart();
      // Refresh every cart view (badge, cart screen), not only the checkout screen.
      dispatch(CartSlice.util.invalidateTags(['Cart']));
      if (!pay?.success) {
        // Same as the web: cash on delivery goes to "success", anything else to "faild" (a hint the order can override).
        const failed = values.payment_method === 'cod' ? '' : '&failed=1';
        router.replace(`/payment-result?order_id=${order_id}&amount=${grandTotal}${failed}` as Href);
        return;
      }
      if (pay.checkout_url) {
        await Linking.openURL(pay.checkout_url);
      } else if (pay.provider_type === 'fawry_plus' || pay.provider_type === 'instapay') {
        const params = new URLSearchParams({
          provider_type: pay.provider_type,
          payment_id: pay.payment_id ?? '',
          status: pay.status ?? '',
          order_id,
          amount: String(grandTotal),
          currency: 'EGP',
        });
        Object.entries(pay.payment_info ?? {}).forEach(([k, v]) => v != null && params.set(k, String(v)));
        if (pay.message) params.set('message', pay.message);
        router.replace(`/payment-result?${params.toString()}` as Href);
      } else if (pay.redirect_url) {
        await Linking.openURL(pay.redirect_url);
      } else {
        router.replace(`/payment-result?order_id=${order_id}&amount=${grandTotal}&currency=EGP` as Href);
      }
      setToast({ message: tCart('toasts.orderCreatedSuccess'), type: 'success' });
    } catch {
      setToast({ message: tCart('toasts.genericError'), type: 'error' });
    }
  };

  const formik = useFormik<CheckoutValues>({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      const next: CheckoutValues =
        values.address_mode === 'new'
          ? { ...values, address: null }
          : { ...values, delivery_address: '', delivery_zone_id: null, delivery_sub_zone_id: null };
      return submit(needsDelivery ? next : { ...next, order_type: 'pickup', branch_id: values.branch_id ?? pickupBranchId });
    },
  });

  const { values, setFieldValue } = formik;
  const zoneId = values.address_mode === 'saved' ? values.address?.delivery_zone_id : values.delivery_zone_id;
  const subZoneId = values.address_mode === 'saved' ? values.address?.delivery_sub_zone_id : values.delivery_sub_zone_id;
  const addressId = values.address_mode === 'saved' ? values.address?.id : undefined;
  const runId = useRef(0);

  // Debounced shipping quote, as on the web.
  useEffect(() => {
    const id = ++runId.current;
    if (values.order_type === 'pickup') {
      setFieldValue('shipping', 0);
      return;
    }
    if (!zoneId) {
      setFieldValue('shipping', null);
      return;
    }
    const timer = setTimeout(async () => {
      setCalculating(true);
      const res = await calculateShipping({
        cart_items: items,
        zone_id: zoneId,
        sub_zone_id: subZoneId || undefined,
        address_id: addressId,
        subtotal: Math.max(0, values.subtotal - values.discount),
      });
      if (id !== runId.current) return;
      setCalculating(false);
      if ('data' in res && res.data) {
        setFieldValue('shipping', Number((res.data as { delivery_fee?: number }).delivery_fee) || 0);
      } else {
        setFieldValue('shipping', null);
        setToast({ message: tCart('toasts.shippingCalculationFailed'), type: 'error' });
      }
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.order_type, zoneId, subZoneId, addressId]);

  return {
    formik,
    mode,
    needsDelivery,
    methods,
    cityList,
    calculating,
    grandTotal: grandTotalOf(values),
    toast,
    setToast,
  };
}

export type CheckoutForm = ReturnType<typeof useCheckoutForm>;
export type { CopyType };
