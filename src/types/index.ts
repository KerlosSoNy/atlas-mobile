// Atlas Mobile - Core Type Definitions
// Migrated from /Users/kero/Work/o-projects/atlas/src/type/

export type Locale = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

export type CopyType = 'hard_copy' | 'soft_copy' | 'digital';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discounted_price?: number | null;
  images: string[];
  cover_image?: string;
  category: string;
  subcategory?: string;
  brand?: string;
  stock?: number;
  is_available?: boolean;
  copy_type?: CopyType;
  is_bestseller?: boolean;
  created_at?: string;
  updated_at?: string;
  ratings?: {
    average: number;
    count: number;
  };
}

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  copy_type: CopyType;
  product?: Product;
}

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
  full_name: string;
  phone_number: string;
  email?: string;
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

export interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  delivery_fee: number;
  discount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'failed';
  payment_status: 'pending' | 'paid' | 'failed';
  payment_method?: string;
  items: CartItem[];
  address: Address;
  created_at: string;
  updated_at: string;
  delivered_at?: string;
  tracking_number?: string;
  notes?: string;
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

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  latitude?: number;
  longitude?: number;
  delivery_zones?: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
  categories?: Category[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  cta_text?: string;
  order?: number;
}

export interface Subject {
  id: string;
  name: string;
  slug: string;
  grade?: string;
  books?: Book[];
}

export interface Book {
  id: string;
  name: string;
  isbn?: string;
  author?: string;
  edition?: string;
  price: number;
  cover_image?: string;
  is_available?: boolean;
}

export interface ProductMenuItem {
  id: string;
  tenant_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  is_build_your_own: boolean;
  build_your_own_config: Record<string, unknown>;
  calories: number | null;
  preparation_time: number | null;
  allergens: unknown[] | null;
  tags: string[];
  sort_order: number;
  track_inventory: boolean;
  stock_quantity: number | null;
  sku: string | null;
  translations: Record<string, unknown>;
  custom_attributes: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;

  cost: number | null;
  compare_at_price: number | null;
  discount_percentage: number | null;
  rating: number | null;
  additional_images: string[];
  category_name: string | null;
  modifiers: unknown[];
  modifier_ids: string[];
  modifier_price_overrides: Record<string, unknown>;
  variations: unknown[];

  [key: string]: unknown;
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
