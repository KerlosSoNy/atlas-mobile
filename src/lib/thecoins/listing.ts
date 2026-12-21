import { COPY_TYPES, copyTypeFromName, type CopyType } from "@/lib/copyType";
import type { Lang, TcAttribute, TcCategoryProducts, TcFilter } from "./types";
import { FORMAT_ATTRIBUTE, localized } from "./catalog";
import { unescapeHtml } from "./cms";

/** One filter group shown in the Filters sheet (same shape as the web sidebar's). */
export type FilterDef = {
    param: string;
    label: string;
    options: { value: string; label: string }[];
    single?: boolean;
    kind?: "options" | "range" | "flags";
    min?: number;
    max?: number;
};

export type SortKey = "new" | "best" | "price-asc" | "price-desc";
export const SORT_KEYS: SortKey[] = ["new", "best", "price-asc", "price-desc"];
export type SearchParams = Record<string, string | string[] | undefined>;

/** Multi-value param: ?level=as,a2 → ["as","a2"]. */
export function paramList(params: SearchParams, key: string): string[] {
    const v = params[key];
    const raw = Array.isArray(v) ? v.join(",") : v ?? "";
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export function paramOne(params: SearchParams, key: string): string | undefined {
    const v = params[key];
    return (Array.isArray(v) ? v[0] : v) || undefined;
}

export function parseSort(params: SearchParams): SortKey {
    const s = paramOne(params, "sort") as SortKey | undefined;
    return s && SORT_KEYS.includes(s) ? s : "new";
}

export function parsePage(params: SearchParams): number {
    const n = Number(paramOne(params, "page"));
    return Number.isInteger(n) && n > 0 ? n : 1;
}

/**
 * URL ⇄ get-category-products for the list pages (/shop, /stationery).
 *
 * The sidebar is exactly the store's `filters[]` (Storefront Filters in the dashboard), in its order.
 * URL keys, kept readable so links can be shared:
 *   ?category=<sub-category slug>  → category_id      (?curriculum= is an old alias)
 *   ?price_min=&price_max=         → same
 *   ?brand=a,b  ?tags=a,b          → brand / filter
 *   ?is_featured=true ?in_stock=true ?on_sale=true → same
 *   ?<attribute key>=a,b           → attr_<key>        (sale_option, subject, level, edition …)
 *   ?teacher=<vendor slug>         → vendor_id        (Book Shop only)
 *   ?format=soft|hard              → old links: the page redirects them to ?sale_option=
 *   ?q= → search, ?sort= → order_by, ?page= → page
 */

const RESERVED = new Set(["q", "sort", "page", "view", "format", "teacher", "category", "curriculum", "price_min", "price_max", "tags", "brand", "rating_min", "is_featured", "in_stock", "on_sale"]);
export const FLAGS = ["is_featured", "in_stock", "on_sale"];
const SORT_API: Record<SortKey, string> = { new: "new_arrival", best: "recommend", "price-asc": "low", "price-desc": "high" };
const ATTR_KEY = /^[a-z][a-z0-9_]*$/;

/** Attribute filters in the URL (any key that isn't one of the fixed ones). */
export function attributeParams(params: SearchParams) {
    return Object.keys(params)
        .filter((k) => !RESERVED.has(k) && ATTR_KEY.test(k) && paramList(params, k).length)
        .map((k) => ({ key: k, values: paramList(params, k) }));
}

/** The store's value of the format attribute for each format it has ("Softcopy" / "Hardcopy"). */
export function formatValues(attributes: TcAttribute[]): Partial<Record<CopyType, string>> {
    const values = attributes.find((a) => a.name === FORMAT_ATTRIBUTE)?.values ?? [];
    return Object.fromEntries(COPY_TYPES.flatMap((f) => values.filter((v) => copyTypeFromName(v.value) === f).slice(0, 1).map((v) => [f, v.value])));
}

/** The one format picked in ?sale_option=, or null for none or both. */
export function selectedFormat(params: SearchParams): CopyType | null {
    const picks = paramList(params, FORMAT_ATTRIBUTE);
    return picks.length === 1 ? copyTypeFromName(picks[0]) : null;
}

export function selectedSlug(params: SearchParams) {
    return paramOne(params, "category") ?? paramOne(params, "curriculum");
}

/** Params that don't narrow the list within its category (or the category itself). */
const NOT_FILTERS = new Set(["category", "curriculum", "sort", "view", "page"]);

/** Whether a search or any filter is on, beyond the category being looked at. */
export function hasFilters(params: SearchParams) {
    return Object.keys(params).some((k) => !NOT_FILTERS.has(k) && (RESERVED.has(k) || ATTR_KEY.test(k)) && paramList(params, k).length > 0);
}

/**
 * The endpoint query for these URL params. `subCategoryId` is the resolved ?category= slug; no `rootId` lists store-wide.
 * `vendorId` is ?teacher= resolved to its vendor.
 */
export function listingQuery(
    params: SearchParams,
    rootId: string | null,
    subCategoryId: string | null,
    perPage: number,
    vendorId: string | null = null,
): Record<string, string> {
    const q: Record<string, string> = {
        page: String(parsePage(params)),
        per_page: String(perPage),
        order_by: SORT_API[parseSort(params)],
        order: parseSort(params) === "price-desc" ? "desc" : "asc",
    };
    const search = paramOne(params, "q")?.trim();
    // Backend: search inside a parent category finds nothing (its products sit in sub-categories),
    // so a search without a sub-category runs store-wide.
    if (subCategoryId) q.category_id = subCategoryId;
    else if (!search && rootId) q.category_id = rootId;
    if (vendorId) q.vendor_id = vendorId;
    if (search) q.search = search;

    const min = paramOne(params, "price_min");
    const max = paramOne(params, "price_max");
    if (min && Number.isFinite(Number(min))) q.price_min = min;
    if (max && Number.isFinite(Number(max))) q.price_max = max;
    if (paramList(params, "brand").length) q.brand = paramList(params, "brand").join(",");
    if (paramList(params, "tags").length) q.filter = paramList(params, "tags").join(",");
    if (paramOne(params, "rating_min")) q.rating_min = paramOne(params, "rating_min")!;
    for (const flag of FLAGS) if (paramOne(params, flag) === "true") q[flag] = "true";
    for (const { key, values } of attributeParams(params)) q[`attr_${key}`] = values.join(",");
    return q;
}

const valueOf = (v: { id: string; name: string } | string) => (typeof v === "string" ? v : v.id);
const nameOf = (v: { id: string; name: string } | string) => unescapeHtml(typeof v === "string" ? v : v.name);

/**
 * Sidebar groups from `filters[]`. `base` is the unfiltered top-level listing: a sub-category's own
 * response has no sub_category filter, but the sidebar keeps offering the siblings.
 */
export function toFilterDefs(
    res: TcCategoryProducts,
    base: TcCategoryProducts | null,
    params: SearchParams,
    attributes: TcAttribute[],
    lang: Lang,
    showOnlyLabel: string,
    /** Book Shop: groups placed after the categories ("By Format", "By Teacher"); they replace the store's own filter of the same name. */
    extra: FilterDef[] = [],
    /** Our title for the store's sub_category group (the store calls it "Sub Category"). */
    categoryLabel?: string,
): FilterDef[] {
    const filters = [...res.filters];
    const baseSub = base?.filters.find((f) => f.name === "sub_category");
    const ownSub = filters.findIndex((f) => f.name === "sub_category");
    // Nothing picked: the list is the base listing (or store-wide), whose own sub_category may hold
    // categories the base leaves out (Soft Copy, Hard Copy, Stationery): use the base's.
    if (baseSub && ownSub >= 0 && !selectedSlug(params)) filters[ownSub] = baseSub;
    else if (baseSub && ownSub < 0) filters.splice(base!.filters.indexOf(baseSub), 0, baseSub);
    const slugs = new Map((base?.sub_categories ?? res.sub_categories).map((c) => [c.id, c.slug]));

    const groups = extra.filter((g) => g.options.length);
    const defs: FilterDef[] = [];
    const flags: TcFilter[] = [];
    for (const f of filters) {
        if (groups.some((g) => g.param === f.name)) continue;
        if (f.type === "boolean") {
            if (FLAGS.includes(f.name)) flags.push(f);
            continue;
        }
        if (f.name === "sub_category") {
            defs.push({
                param: "category",
                label: categoryLabel || f.label,
                single: true,
                options: (f.values ?? []).map((v) => ({ value: slugs.get(valueOf(v)) ?? valueOf(v), label: nameOf(v) })),
            });
            defs.push(...groups);
        } else if (f.type === "range") {
            if (f.name !== "price_range" || f.min == null || f.max == null || f.min >= f.max) continue;
            defs.push({ kind: "range", param: "price", label: f.label, min: f.min, max: f.max, options: [] });
        } else {
            const param = f.name;
            defs.push({
                param,
                label: f.label,
                single: f.type === "select",
                options: (f.values ?? []).map((v, i) => ({ value: valueOf(v), label: f.value_labels?.[i] ?? nameOf(v) })),
            });
        }
    }
    if (groups.length && !defs.includes(groups[0])) defs.unshift(...groups);
    if (flags.length) defs.push({ kind: "flags", param: "flags", label: showOnlyLabel, options: flags.map((f) => ({ value: f.name, label: f.label })) });

    // Attribute picks from a link (e.g. a subject card on Home) whose facet isn't switched on in
    // Storefront Filters: list them so they can be seen and removed.
    for (const { key, values } of attributeParams(params)) {
        if (defs.some((d) => d.param === key)) continue;
        const a = attributes.find((x) => x.name === key);
        defs.push({ param: key, label: a ? localized(a.label, a.translations, lang) : key, options: values.map((v) => ({ value: v, label: v })) });
    }
    return defs;
}

/** Title: the search, the chosen sub-category, the teacher, a single attribute pick (not the format), else the category itself. */
export function listingTitle(
    res: TcCategoryProducts,
    base: TcCategoryProducts | null,
    params: SearchParams,
    lang: Lang,
    searchTitle: (q: string) => string,
    /** Title when the listing has no category of its own (the store-wide Book Shop). */
    fallback = "",
    teacherName?: string,
) {
    const q = paramOne(params, "q")?.trim();
    if (q) return searchTitle(q);
    const slug = selectedSlug(params);
    const sub = slug && (base?.sub_categories ?? res.sub_categories).find((c) => c.slug === slug);
    if (sub) return localized(sub.name, sub.translations, lang);
    if (teacherName) return teacherName;
    const attrs = attributeParams(params).filter((a) => a.key !== FORMAT_ATTRIBUTE);
    if (attrs.length === 1 && attrs[0].values.length === 1) return attrs[0].values[0];
    const c = base?.category ?? res.category;
    return c ? localized(c.name, c.translations, lang) : fallback || (res.seo?.heading ?? "");
}
