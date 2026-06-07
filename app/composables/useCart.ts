import type { CartItem, Product } from "~/types/store"
import { useLocalStorage } from "@vueuse/core"
import { computed } from "vue"
import { primaryImage } from "~/utils/image"

// Module-level singletons so every component shares the same cart instance.
const items = useLocalStorage<CartItem[]>("aurora-cart", [], {
  // Guard against corrupted storage values.
  serializer: {
    read: (v): CartItem[] => {
      try {
        const parsed = JSON.parse(v)
        return Array.isArray(parsed) ? parsed : []
      }
      catch {
        return []
      }
    },
    write: v => JSON.stringify(v),
  },
})

// Controls the slide-out cart drawer from anywhere in the app.
const isCartOpen = ref(false)

export function useCart() {
  const count = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  const subtotal = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0),
  )

  function findIndex(id: number) {
    return items.value.findIndex(i => i.id === id)
  }

  function addItem(product: Product, quantity = 1) {
    const idx = findIndex(product.id)
    if (idx >= 0) {
      items.value[idx]!.quantity += quantity
    }
    else {
      items.value.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: primaryImage(product.images),
        category: product.category?.name ?? "Uncategorized",
        quantity,
      })
    }
  }

  function setQuantity(id: number, quantity: number) {
    const idx = findIndex(id)
    if (idx < 0)
      return
    if (quantity <= 0)
      items.value.splice(idx, 1)
    else
      items.value[idx]!.quantity = quantity
  }

  function increment(id: number) {
    const idx = findIndex(id)
    if (idx >= 0)
      items.value[idx]!.quantity += 1
  }

  function decrement(id: number) {
    const idx = findIndex(id)
    if (idx >= 0)
      setQuantity(id, items.value[idx]!.quantity - 1)
  }

  function removeItem(id: number) {
    const idx = findIndex(id)
    if (idx >= 0)
      items.value.splice(idx, 1)
  }

  function clear() {
    items.value = []
  }

  function openCart() {
    isCartOpen.value = true
  }

  return {
    items,
    count,
    subtotal,
    isCartOpen,
    addItem,
    setQuantity,
    increment,
    decrement,
    removeItem,
    clear,
    openCart,
  }
}
