import type { useFormik } from 'formik';
import type { Address } from '@/types';

// Same fields and rules as the web form (`../atlas/src/components/dashboard/Addresses.tsx`).
export type FormValues = {
  label: string;
  address: string;
  cityId: string; // delivery_zone_id of the chosen city
  building: string;
  floor: string;
  apartment: string;
  isDefault: boolean;
};

export type AddressFormik = ReturnType<typeof useFormik<FormValues>>;

export const EMPTY: FormValues = { label: '', address: '', cityId: '', building: '', floor: '', apartment: '', isDefault: false };

/** Form values for editing a saved address. */
export const toFormValues = (item: Address): FormValues => ({
  label: item.label ?? '',
  address: item.address ?? '',
  cityId: item.delivery_zone_id ?? '',
  building: item.building_number ?? '',
  floor: item.floor ?? '',
  apartment: item.apartment ?? '',
  isDefault: !!item.is_default,
});

/** One line for a saved address, as the web shows it. */
export const fullAddress = (a: Address) =>
  [a.address, a.delivery_sub_zone_name || a.area_name, a.delivery_zone_name || a.governorate_name]
    .filter(Boolean)
    .join(', ');

/** Server message from an RTK Query error, if it sent one. */
export function serverMessage(err: unknown): string | undefined {
  const data = (err as { data?: { message?: unknown; error?: unknown } } | undefined)?.data;
  const msg = data?.message || data?.error;
  return typeof msg === 'string' && msg ? msg : undefined;
}
