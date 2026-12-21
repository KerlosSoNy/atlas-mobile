import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { CheckoutScreen } from '@/components/checkout/CheckoutScreen';
import type { CopyType } from '@/lib/copyType';

const asCopyType = (v: unknown): CopyType | undefined => (v === 'soft' || v === 'hard' ? v : undefined);

export default function CheckOutRoute() {
  const { type, first } = useLocalSearchParams<{ type?: string; first?: string }>();
  return <CheckoutScreen type={asCopyType(type)} first={asCopyType(first)} />;
}
