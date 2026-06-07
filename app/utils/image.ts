// The Platzi Fake Store API frequently returns malformed image data:
//   - arrays where each element is a stringified array: '["https://..."]'
//   - leftover quotes / brackets inside the URL
//   - placeholder hosts that no longer resolve
// These helpers clean that up and provide a graceful fallback.

const PLACEHOLDER
  = "data:image/svg+xml;utf8,"
    + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
        <rect width="600" height="600" fill="#ece9f7"/>
        <g fill="none" stroke="#a99fe0" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">
          <rect x="180" y="200" width="240" height="200" rx="16"/>
          <circle cx="250" cy="270" r="26"/>
          <path d="M200 380l70-70 60 55 50-45 40 40"/>
        </g>
      </svg>`,
    )

export const FALLBACK_IMAGE = PLACEHOLDER

function clean(raw: string): string {
  if (!raw)
    return ""
  // Strip wrapping brackets / quotes the API sometimes leaves in, e.g. '["url"]'
  const cleaned = raw
    .replace(/^\[?"?/, "")
    .replace(/"?\]?$/, "")
    .replace(/["[\]]/g, "")
    .trim()
  return /^https?:\/\//i.test(cleaned) ? cleaned : ""
}

/** Normalize a product's `images` array into a list of usable URLs. */
export function normalizeImages(images: unknown): string[] {
  const list = Array.isArray(images) ? images : [images]
  const urls = list
    .map(item => (typeof item === "string" ? clean(item) : ""))
    .filter(Boolean)
  return urls.length ? urls : [FALLBACK_IMAGE]
}

/** First usable image for a product, or the fallback placeholder. */
export function primaryImage(images: unknown): string {
  return normalizeImages(images)[0] ?? FALLBACK_IMAGE
}

/** Use as `@error` handler on <img> to swap in the placeholder once. */
export function onImageError(e: Event) {
  const el = e.target as HTMLImageElement
  if (el.src !== FALLBACK_IMAGE)
    el.src = FALLBACK_IMAGE
}

/** Format a number as a EUR price string. */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value || 0)
}
