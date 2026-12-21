import type { CmsPage, CmsWidget } from "./types";

/** Small readers for CMS widget settings (every setting is `unknown` until checked). */

export const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/**
 * HTML entities decoded. Some store descriptions arrive escaped, even twice
 * (`&lt;p&gt;…&amp;nbsp;&lt;/p&gt;`), so it decodes until nothing changes and the tags are real tags.
 */
export function unescapeHtml(html: unknown) {
    let s = str(html);
    for (let i = 0; i < 5; i++) {
        const next = s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
            if (e[0] !== "#") return NAMED[e.toLowerCase()] ?? m;
            const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
            return Number.isFinite(code) ? String.fromCodePoint(code) : m;
        });
        if (next === s) break;
        s = next;
    }
    return s;
}

/** Rich text as one plain line. */
export const plain = (html: unknown) =>
    unescapeHtml(html).replace(/<[^>]+>/g, " ").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

/** Rich text split into its paragraphs, as plain text. */
export const paragraphs = (html: unknown) =>
    unescapeHtml(html)
        .split(/<\/p>|<br\s*\/?>/i)
        .map(plain)
        .filter(Boolean);

/**
 * The page in Arabic. The CMS keeps one text per field, so Arabic sits beside it as `<key>_ar`
 * (`title_ar`, `content_ar`, an item's `label_ar`, a banner card's `title_ar` …). Each non-empty one
 * replaces its `<key>`, at any depth; an empty or missing one leaves the English. `data` (products,
 * categories the widget pulls in) is left alone: those carry their own `translations`.
 */
export function localizePage(page: CmsPage): CmsPage {
    const walk = (v: unknown): unknown => {
        if (Array.isArray(v)) return v.map(walk);
        if (!v || typeof v !== "object") return v;
        const o = v as Record<string, unknown>;
        const out: Record<string, unknown> = {};
        for (const [k, val] of Object.entries(o)) out[k] = k === "data" ? val : walk(val);
        for (const k of Object.keys(o)) {
            if (!k.endsWith("_ar")) continue;
            const ar = o[k];
            if (typeof ar === "string" ? ar.trim() : Array.isArray(ar) && ar.length) out[k.slice(0, -3)] = out[k];
        }
        return out;
    };
    return walk(page) as CmsPage;
}

export const list = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

/** Every widget of a page, in order. */
export const pageWidgets = (page: CmsPage | null): CmsWidget[] => (page?.rows ?? []).flatMap((r) => r.columns.flatMap((c) => c.widgets));

/** A stats-counter item: the widget's repeatable entry. */
export type StatItem = { icon?: string; prefix?: string; label?: string; value?: string; suffix?: string };

/** The Help Center's questions: each faq-accordion widget is one topic. */
export const helpTopics = (page: CmsPage | null) =>
    pageWidgets(page)
        .filter((w) => w.widget_type === "faq-accordion")
        .map((w) => ({
            title: str(w.title),
            items: list<{ question?: string; answer?: string }>(w.items).map((i) => ({ question: str(i.question), answer: plain(i.answer) })),
        }))
        .filter((topic) => topic.items.length);
