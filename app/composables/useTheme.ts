import { useLocalStorage } from "@vueuse/core"
import { computed } from "vue"

// ── Default palette: "Mahogany & Ivory" ────────────────────────────────────
export const DEFAULT_THEME = { bg: "#fcfcfd", accent: "#561a09" }

export interface ThemeState { bg: string, accent: string }

// Module-level singleton so the panel, header and plugin share one source.
const theme = useLocalStorage<ThemeState>("aurora-theme", { ...DEFAULT_THEME }, {
  serializer: {
    read: (v): ThemeState => {
      try {
        const p = JSON.parse(v)
        if (p && typeof p.bg === "string" && typeof p.accent === "string")
          return p
      }
      catch {}
      return { ...DEFAULT_THEME }
    },
    write: v => JSON.stringify(v),
  },
})

// When linked, editing the accent auto-derives a matching light surface.
const linked = useLocalStorage<boolean>("aurora-theme-linked", true)

// ── Colour helpers ──────────────────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "").trim()
  if (h.length === 3)
    h = h.split("").map(c => c + c).join("")
  const n = Number.parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function clamp(n: number, min = 0, max = 255) {
  return Math.min(max, Math.max(min, n))
}

export function isValidHex(hex: string): boolean {
  return /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim())
}

export function normalizeHex(hex: string): string {
  let h = hex.trim().replace(/^#?/, "#")
  if (h.length === 4)
    h = "#" + h.slice(1).split("").map(c => c + c).join("")
  return h.toLowerCase()
}

/** WCAG relative luminance (0 = black, 1 = white). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two hex colours (1–21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map(c => c / 255) as [number, number, number]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  let h = 0
  let s = 0
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r)
      h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g)
      h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }
  return [h, s, l]
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (h < 60)
    [r, g, b] = [c, x, 0]
  else if (h < 120)
    [r, g, b] = [x, c, 0]
  else if (h < 180)
    [r, g, b] = [0, c, x]
  else if (h < 240)
    [r, g, b] = [0, x, c]
  else if (h < 300)
    [r, g, b] = [x, 0, c]
  else
    [r, g, b] = [c, 0, x]
  const to = (v: number) => clamp(Math.round((v + m) * 255)).toString(16).padStart(2, "0")
  return `#${to(r)}${to(g)}${to(b)}`
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

export function useTheme() {
  const bg = computed({
    get: () => theme.value.bg,
    set: v => (theme.value = { ...theme.value, bg: normalizeHex(v) }),
  })
  const accent = computed({
    get: () => theme.value.accent,
    set: v => (theme.value = { ...theme.value, accent: normalizeHex(v) }),
  })

  // Contrast between the two brand colours — a good readability proxy.
  const contrast = computed(() => contrastRatio(theme.value.bg, theme.value.accent))
  const contrastOk = computed(() => contrast.value >= 3.5)

  /** Push the two brand colours onto <html>; the CSS does the rest. */
  function apply() {
    if (typeof document === "undefined")
      return
    const root = document.documentElement
    root.style.setProperty("--brand-bg", theme.value.bg)
    root.style.setProperty("--brand-accent", theme.value.accent)
  }

  function set(next: Partial<ThemeState>) {
    theme.value = { ...theme.value, ...next }
  }

  /** A light, subtly-tinted surface in the accent's own hue. */
  function deriveSurface(accentHex: string): string {
    const [h, s] = hexToHsl(accentHex)
    const surfaceS = Math.min(0.14, Math.max(0.02, s * 0.3))
    return hslToHex(h, surfaceS, 0.965)
  }

  /** Set the accent; when linked, the surface follows along automatically. */
  function setAccent(hex: string) {
    const v = normalizeHex(hex)
    theme.value = linked.value
      ? { accent: v, bg: deriveSurface(v) }
      : { ...theme.value, accent: v }
  }

  /** Toggle the accent → surface link, syncing the surface immediately when on. */
  function setLinked(on: boolean) {
    linked.value = on
    if (on)
      theme.value = { ...theme.value, bg: deriveSurface(theme.value.accent) }
  }

  function swap() {
    theme.value = { bg: theme.value.accent, accent: theme.value.bg }
  }

  function reset() {
    theme.value = { ...DEFAULT_THEME }
  }

  /** Generate a harmonious, high-contrast light + dark pair (Huemint-style). */
  function shuffle() {
    const base = rand(0, 360)
    const schemes = [0, 30, -30, 180, 150, -150]
    const offset = schemes[Math.floor(rand(0, schemes.length))]!

    const dark = hslToHex(base, rand(0.4, 0.8), rand(0.12, 0.24))
    let light = hslToHex(base + offset, rand(0.15, 0.55), rand(0.93, 0.975))

    // Guarantee the pair stays readable together.
    if (contrastRatio(light, dark) < 4)
      light = hslToHex(base + offset, rand(0.1, 0.3), 0.97)

    theme.value = { bg: light, accent: dark }
  }

  return {
    theme,
    bg,
    accent,
    linked,
    contrast,
    contrastOk,
    apply,
    set,
    setAccent,
    setLinked,
    deriveSurface,
    swap,
    reset,
    shuffle,
  }
}
