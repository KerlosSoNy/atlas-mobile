/**
 * Shapes of the TheCoins storefront responses the site reads.
 * Only the fields we use are typed; everything else stays `unknown`.
 * Verified against the live store with `call_storefront_api` / curl.
 */

export type Lang = "en" | "ar";

export type Translations = Partial<Record<Lang, { name?: string; label?: string; description?: string }>>;

/** A product as CMS widgets (products-by-category, featured-products) and get-full-menu return it. */
export type TcProduct = {
    id: string;
    name: string;
    description: string | null;
    price: number;
    compare_at_price: number | null;
    image_url: string | null;
    additional_images?: string[];
    category_id: string | null;
    sku: string | null;
    is_available: boolean;
    is_featured: boolean;
    stock_quantity: number | null;
    track_inventory: boolean;
    created_at?: string;
    custom_attributes: Record<string, string | string[] | null> | null;
    translations?: Translations;
    /** get-full-menu only: ids of the option groups (e.g. "Copy Type") attached to the product. */
    modifier_ids?: string[];
    modifier_price_overrides?: Record<string, number> | null;
    /** get-category-products only: option groups with their options, and the category's name. */
    modifiers?: (TcModifier & { price_overrides?: Record<string, number> | null })[];
    /** get-category-products / get-menu-items: variation groups ("Sale Option": Softcopy / Hardcopy). */
    variations?: TcModifier[];
    category_name?: string;
    /** get-menu-items only. */
    category_slug?: string;
    parent_category_id?: string | null;
    /** The seller, which on Atlas is the book's teacher (null when the store has none). */
    vendor?: Pick<TcVendor, "id" | "slug" | "name" | "logo_url"> | null;
};

/** A vendor (get-vendors). Atlas's teachers are its vendors. */
export type TcVendor = {
    id: string;
    slug: string;
    name: string;
    logo_url: string | null;
    cover_url: string | null;
    tagline: string | null;
    products_count: number;
};

export type TcCategory = {
    id: string;
    name: string;
    parent_category_id: string | null;
    sort_order: number;
    image_url: string | null;
    is_active: boolean;
    translations?: Translations;
};

export type TcModifierOption = {
    id: string;
    name: string;
    is_default: boolean;
    is_available: boolean;
    price_modifier: number;
};

/** An option group ("Copy Type": Soft Copy / Hard Copy). */
export type TcModifier = {
    id: string;
    name: string;
    options: TcModifierOption[];
};

export type TcFullMenu = {
    categories: TcCategory[];
    items: TcProduct[];
    modifiers: TcModifier[];
};

export type TcAttributeValue = {
    id: string;
    value: string;
    image_url: string | null;
    translations?: Translations;
};

export type TcAttribute = {
    id: string;
    name: string;
    label: string;
    values: TcAttributeValue[];
    translations?: Translations;
};

/** A CMS widget as get-cms-pages returns it: flat, every saved setting at the top level. */
export type CmsWidget = {
    widget_type: string;
    type?: string;
    [key: string]: unknown;
};

export type CmsColumn = { column_id: string; span: number; widgets: CmsWidget[] };

export type CmsRow = {
    row_id: string;
    full_width: boolean;
    background_color: string | null;
    columns: CmsColumn[];
};

export type CmsPage = {
    id: string;
    title: string;
    slug: string;
    status: string;
    rows: CmsRow[];
};

/** One entry of get-category-products `filters[]` (the admin's Storefront Filters, ordered and localized). */
export type TcFilter = {
    name: string;
    label: string;
    type: "select" | "multi_select" | "range" | "boolean";
    /** sub_category: `{id, name}`; attribute facets / brand / tags: plain strings. */
    values?: ({ id: string; name: string } | string)[];
    value_labels?: string[];
    min?: number;
    max?: number;
};

export type TcListCategory = {
    id: string;
    name: string;
    slug: string;
    parent_category_id: string | null;
    translations?: Translations;
};

export type TcCategoryProducts = {
    category: TcListCategory | null;
    sub_categories: TcListCategory[];
    filters: TcFilter[];
    products: TcProduct[];
    pagination: { page: number; per_page: number; total_pages: number; products_count: number };
    active_filters: Record<string, unknown>;
    seo?: { title?: string; description?: string; heading?: string; canonical_path?: string };
};

/** A navigation menu link (get-navigation-menu?location=…); `label` is already in the request language. */
export type TcNavItem = {
    id: string;
    label: string;
    item_type: "custom" | "category" | "page" | string;
    url: string | null;
    resolved_url: string | null;
    category_id: string | null;
    category_slug: string | null;
    target: string | null;
    sort_order: number;
    is_active: boolean;
    children?: TcNavItem[];
};
