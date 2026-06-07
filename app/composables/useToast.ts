import { ref } from "vue"

export interface Toast {
  id: number
  title: string
  description?: string
}

// Shared, app-wide toast queue rendered by <AppToaster>.
const toasts = ref<Toast[]>([])
let seed = 0

export function useToast() {
  function toast(title: string, description?: string, duration = 2600) {
    const id = ++seed
    toasts.value.push({ id, title, description })
    setTimeout(() => dismiss(id), duration)
  }

  function dismiss(id: number) {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx >= 0)
      toasts.value.splice(idx, 1)
  }

  return { toasts, toast, dismiss }
}
