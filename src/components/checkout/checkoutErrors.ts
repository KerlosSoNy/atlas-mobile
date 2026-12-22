import { type CheckoutForm } from './useCheckoutForm';

export function showError(formik: CheckoutForm['formik'], field: string): string | undefined {
  const touched = (formik.touched as Record<string, unknown>)[field];
  const error = (formik.errors as Record<string, unknown>)[field];
  return (touched || formik.submitCount > 0) && typeof error === 'string' ? error : undefined;
}
