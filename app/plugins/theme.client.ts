import { watch } from "vue"
import { useTheme } from "~/composables/useTheme"

// Applies the persisted two-colour theme to <html> as early as possible and
// keeps the CSS variables in sync whenever the palette changes.
export default defineNuxtPlugin(() => {
  const { theme, apply } = useTheme()
  apply()
  watch(theme, apply, { deep: true })
})
