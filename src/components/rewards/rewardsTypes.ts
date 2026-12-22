import type { CustomerTier, LoyaltyTransaction } from '@/types';

// The web reads `next_tier` and `gift_card.is_fully_used`; the hand-written types do not list them yet.
export type TierWithNext = CustomerTier & { next_tier?: { name: string; min_points: number } | null };
export type GiftCard = NonNullable<LoyaltyTransaction['gift_card']> & { is_fully_used?: boolean };

export type Coupon = { id: string; title: string; code?: string | null; validUntil?: string | null; active: boolean };

export const fmt = (n: number) => n.toLocaleString('en-US');
