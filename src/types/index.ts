// Atlas Mobile - shared domain types for customers, addresses, loyalty and delivery.
//
// Catalog, product, CMS and listing types live in `@/lib/thecoins/types` (Tc*),
// checked against the live TheCoins responses. Do not add product types here.
// Cart types are exported by `CartSlice`, copy type by `@/lib/copyType`.

// Shape checked against the live customer-addresses response (same as the web).
export interface Address {
  id: string;
  customer_id?: string;
  tenant_id?: string;
  label?: string | null;
  address: string;
  street?: string | null;
  building_number?: string | null;
  floor?: string | null;
  apartment?: string | null;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_default?: boolean;
  country_code?: string | null;
  governorate_name?: string | null;
  area_name?: string | null;
  city?: string | null;
  state?: string | null;
  delivery_zone_id?: string | null;
  delivery_sub_zone_id?: string | null;
  delivery_zone_name?: string | null;
  delivery_sub_zone_name?: string | null;
}

export interface CustomerAddressResult {
  success: boolean;
  data: Address[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  avatar_url?: string | null;
  favorites: string[];
  tier?: CustomerTier;
}

export interface CustomerTier {
  name: string;
  min_points: number;
  color?: string | null;
  benefits?: string[];
  points_to_next_tier: number;
  progress_percentage: number;
  is_max_tier: boolean;
}

export interface LoyaltyTransaction {
  id: string;
  type: 'earn' | 'redeem' | 'adjust' | 'expire';
  points: number;
  description: string | null;
  status: string;
  created_at: string;
  gift_card?: { code: string; name: string; status: string; expires_at: string | null } | null;
}

export interface Reward {
  id: string;
  name: string;
  description: string | null;
  points_cost: number;
  reward_type: string;
  value: number | null;
}

// get-delivery-locations response (same as the web DeliveryZonesResponse).
export interface DeliveryLocation {
  name: string;
  branch_id: string;
  branch_name: string;
  zone_id: string | null;
  zone_name: string;
  city: string;
  radius_km: number;
  priority?: number;
  delivery_fee: number;
  min_order: number;
  free_delivery_above?: number | null;
  sort_order: number;
  source: string;
  governorate_name: string | null;
  area_name: string;
  state: string;
  sub_zone_id?: string | null;
  sub_zone_name?: string | null;
}

export interface DeliveryCity {
  name: string;
  governorate_name: string;
  state: string;
  country_code: string;
  locations_count: number;
  locations: DeliveryLocation[];
  branches_count: number;
  sub_zone_id: string | null;
  zone_id: string | null;
}

export interface DeliveryZonesResponse {
  success: boolean;
  tenant_id: string;
  cities_count: number;
  cities: DeliveryCity[];
}
