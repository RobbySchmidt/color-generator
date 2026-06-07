<script setup lang="ts">
import type { Product } from "~/types/store"
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck, Undo2 } from "@lucide/vue"
import { computed, ref, watch } from "vue"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "~/composables/useCart"
import { useStoreApi } from "~/composables/useStoreApi"
import { useToast } from "~/composables/useToast"
import { formatPrice, normalizeImages, onImageError } from "~/utils/image"

const route = useRoute()
const api = useStoreApi()
const { addItem, openCart } = useCart()
const { toast } = useToast()

const id = computed(() => route.params.id as string)

const { data: product, pending, error } = await useAsyncData<Product>(
  () => `product-${id.value}`,
  () => api.getProduct(id.value),
  { watch: [id] },
)

const gallery = computed(() => normalizeImages(product.value?.images))
const activeImage = ref(0)
watch(product, () => { activeImage.value = 0 })

const quantity = ref(1)
const related = ref<Product[]>([])

function increment() {
  quantity.value++
}
function decrement() {
  if (quantity.value > 1)
    quantity.value--
}

function addToCart() {
  if (!product.value)
    return
  addItem(product.value, quantity.value)
  toast("Added to cart", `${quantity.value} × ${product.value.title}`)
  quantity.value = 1
}

function buyNow() {
  if (!product.value)
    return
  addItem(product.value, quantity.value)
  openCart()
}

async function loadRelated(categoryId: number, excludeId: number) {
  try {
    const list = await api.getProductsByCategory(categoryId, { limit: 5 })
    related.value = list.filter(p => p.id !== excludeId).slice(0, 4)
  }
  catch {
    related.value = []
  }
}

watch(
  product,
  (p) => {
    if (p?.category?.id)
      loadRelated(p.category.id, p.id)
  },
  { immediate: true },
)

useHead(() => ({
  title: product.value?.title ?? "Product",
}))
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <!-- Back -->
    <NuxtLink to="/" class="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1.5 text-sm transition-colors">
      <ArrowLeft class="size-4" /> Back to shop
    </NuxtLink>

    <!-- Loading -->
    <div v-if="pending" class="grid gap-10 lg:grid-cols-2">
      <Skeleton class="aspect-square w-full rounded-2xl" />
      <div class="space-y-4">
        <Skeleton class="h-5 w-24" />
        <Skeleton class="h-10 w-3/4" />
        <Skeleton class="h-8 w-32" />
        <Skeleton class="h-24 w-full" />
        <Skeleton class="h-12 w-full" />
      </div>
    </div>

    <!-- Error / not found -->
    <div v-else-if="error || !product" class="flex flex-col items-center gap-4 py-24 text-center">
      <h1 class="font-heading text-2xl font-bold">
        Product not found
      </h1>
      <p class="text-muted-foreground">
        This product may have been removed or the link is invalid.
      </p>
      <NuxtLink to="/">
        <Button>Back to shop</Button>
      </NuxtLink>
    </div>

    <!-- Detail -->
    <div v-else class="grid gap-10 lg:grid-cols-2">
      <!-- Gallery -->
      <div class="space-y-4">
        <div class="relative aspect-square overflow-hidden rounded-2xl border bg-muted">
          <img
            :src="gallery[activeImage]"
            :alt="product.title"
            class="h-full w-full object-cover"
            @error="onImageError"
          >
        </div>
        <div v-if="gallery.length > 1" class="flex gap-3">
          <button
            v-for="(img, i) in gallery"
            :key="i"
            class="relative size-20 overflow-hidden rounded-xl border-2 transition-all"
            :class="activeImage === i ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'"
            @click="activeImage = i"
          >
            <img
              :src="img"
              :alt="`${product.title} ${i + 1}`"
              class="h-full w-full object-cover"
              @error="onImageError"
            >
          </button>
        </div>
      </div>

      <!-- Info -->
      <div class="flex flex-col">
        <Badge variant="secondary" class="mb-3 w-fit">
          {{ product.category?.name || "Uncategorized" }}
        </Badge>
        <h1 class="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
          {{ product.title }}
        </h1>
        <p class="mt-4 text-3xl font-bold">
          {{ formatPrice(product.price) }}
        </p>

        <p class="text-muted-foreground mt-6 leading-relaxed">
          {{ product.description }}
        </p>

        <Separator class="my-8" />

        <!-- Quantity + actions -->
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center rounded-full border">
            <button
              class="hover:bg-muted flex size-10 items-center justify-center rounded-full transition-colors disabled:opacity-40"
              :disabled="quantity <= 1"
              aria-label="Decrease quantity"
              @click="decrement"
            >
              <Minus class="size-4" />
            </button>
            <span class="w-10 text-center font-semibold">{{ quantity }}</span>
            <button
              class="hover:bg-muted flex size-10 items-center justify-center rounded-full transition-colors"
              aria-label="Increase quantity"
              @click="increment"
            >
              <Plus class="size-4" />
            </button>
          </div>

          <Button size="lg" class="flex-1 rounded-full shadow-lg shadow-primary/20" @click="addToCart">
            <ShoppingBag class="size-5" /> Add to cart
          </Button>
          <Button size="lg" variant="outline" class="rounded-full" @click="buyNow">
            Buy now
          </Button>
        </div>

        <!-- Perks -->
        <div class="mt-8 grid gap-3 sm:grid-cols-3">
          <div class="bg-muted/50 flex items-center gap-2 rounded-xl border p-3 text-sm">
            <Truck class="size-5 shrink-0 text-primary" />
            <span>Fast delivery</span>
          </div>
          <div class="bg-muted/50 flex items-center gap-2 rounded-xl border p-3 text-sm">
            <Undo2 class="size-5 shrink-0 text-primary" />
            <span>30-day returns</span>
          </div>
          <div class="bg-muted/50 flex items-center gap-2 rounded-xl border p-3 text-sm">
            <ShieldCheck class="size-5 shrink-0 text-primary" />
            <span>2-year warranty</span>
          </div>
        </div>

        <div class="text-muted-foreground mt-6 flex items-center gap-2 text-sm">
          <Check class="size-4 text-emerald-500" /> In stock — ready to ship
        </div>
      </div>
    </div>

    <!-- Related -->
    <div v-if="related.length" class="mt-20">
      <h2 class="font-heading mb-6 text-2xl font-bold tracking-tight">
        You might also like
      </h2>
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <ProductCard
          v-for="item in related"
          :key="item.id"
          :product="item"
        />
      </div>
    </div>
  </div>
</template>
