<script setup lang="ts">
import type { Category, Product } from "~/types/store"
import { ArrowRight, Frown, PackageSearch, RefreshCw, Sparkles, Truck, Undo2 } from "@lucide/vue"
import { computed, ref, watch } from "vue"
import { Button } from "@/components/ui/button"
import { useStoreApi } from "~/composables/useStoreApi"

const PAGE = 12
const api = useStoreApi()
const route = useRoute()

const categories = ref<Category[]>([])
const products = ref<Product[]>([])
const activeCategory = ref<number | null>(null)
const searchTerm = computed(() => ((route.query.q as string) ?? "").trim())

const pending = ref(true)
const loadingMore = ref(false)
const done = ref(false)
const failed = ref(false)
const offset = ref(0)

// Categories rendered in the rail (skip empty/garbage names from the public API).
const visibleCategories = computed(() =>
  categories.value.filter(c => c.name && c.name.length <= 24).slice(0, 12),
)

async function loadCategories() {
  try {
    categories.value = await api.getCategories()
  }
  catch {
    categories.value = []
  }
}

async function loadProducts(reset = false) {
  if (reset) {
    offset.value = 0
    done.value = false
    pending.value = true
  }
  else {
    loadingMore.value = true
  }
  failed.value = false

  try {
    const batch = await api.getProducts({
      offset: offset.value,
      limit: PAGE,
      title: searchTerm.value || undefined,
      categoryId: activeCategory.value ?? undefined,
    })
    products.value = reset ? batch : [...products.value, ...batch]
    offset.value += batch.length
    if (batch.length < PAGE)
      done.value = true
  }
  catch {
    failed.value = true
    if (reset)
      products.value = []
  }
  finally {
    pending.value = false
    loadingMore.value = false
  }
}

function selectCategory(id: number | null) {
  activeCategory.value = id
}

function scrollToProducts() {
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })
}

// Client-side fetching keeps the cart/storage and live filtering simple and
// avoids hydration mismatches from the volatile public API.
onMounted(() => {
  loadCategories()
})

watch(
  [activeCategory, searchTerm],
  () => loadProducts(true),
  { immediate: true },
)

const heading = computed(() => {
  if (searchTerm.value)
    return `Results for "${searchTerm.value}"`
  if (activeCategory.value) {
    const c = categories.value.find(c => c.id === activeCategory.value)
    return c?.name || "Products"
  }
  return "All products"
})

useHead({ title: "Modern Online Shop" })
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="bg-aurora relative overflow-hidden border-b">
      <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div class="mx-auto max-w-3xl text-center">
          <span class="bg-background/70 text-foreground/80 mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur">
            <Sparkles class="size-3.5 text-primary" />
            New season · Fresh arrivals every week
          </span>
          <h1 class="font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">
            Shop the <span class="text-gradient">future</span>,
            <br class="hidden sm:block">
            delivered today.
          </h1>
          <p class="text-muted-foreground mx-auto mt-6 max-w-xl text-lg">
            Discover curated products across every category — at prices that feel just right. Modern, fast and effortless.
          </p>
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" class="rounded-full px-7 shadow-lg shadow-primary/25" @click="scrollToProducts">
              Start shopping
              <ArrowRight class="size-4" />
            </Button>
          </div>

          <div class="text-muted-foreground mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm">
            <span class="flex items-center gap-2"><Truck class="size-4 text-primary" /> Free shipping over €50</span>
            <span class="flex items-center gap-2"><Undo2 class="size-4 text-primary" /> 30-day returns</span>
            <span class="flex items-center gap-2"><Sparkles class="size-4 text-primary" /> Secure checkout</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Category rail -->
    <section class="border-b bg-background/60">
      <div class="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-4 sm:px-6 lg:px-8 no-scrollbar">
        <button
          class="shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
          :class="activeCategory === null ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'"
          @click="selectCategory(null)"
        >
          All
        </button>
        <button
          v-for="c in visibleCategories"
          :key="c.id"
          class="shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
          :class="activeCategory === c.id ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'"
          @click="selectCategory(c.id)"
        >
          {{ c.name }}
        </button>
      </div>
    </section>

    <!-- Products -->
    <section id="products" class="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8">
      <div class="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 class="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {{ heading }}
          </h2>
          <p v-if="!pending && products.length" class="text-muted-foreground mt-1 text-sm">
            {{ products.length }} item{{ products.length === 1 ? "" : "s" }}{{ done ? "" : "+" }}
          </p>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="pending" class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <ProductCardSkeleton v-for="n in 8" :key="n" />
      </div>

      <!-- Error -->
      <div v-else-if="failed && !products.length" class="flex flex-col items-center gap-4 py-20 text-center">
        <Frown class="text-muted-foreground size-12" />
        <div>
          <p class="font-semibold">
            Couldn't load products
          </p>
          <p class="text-muted-foreground text-sm">
            The store API might be unavailable. Please try again.
          </p>
        </div>
        <Button variant="outline" @click="loadProducts(true)">
          <RefreshCw class="size-4" /> Retry
        </Button>
      </div>

      <!-- Empty -->
      <div v-else-if="!products.length" class="flex flex-col items-center gap-4 py-20 text-center">
        <PackageSearch class="text-muted-foreground size-12" />
        <div>
          <p class="font-semibold">
            No products found
          </p>
          <p class="text-muted-foreground text-sm">
            Try a different category or search term.
          </p>
        </div>
        <Button variant="outline" @click="selectCategory(null)">
          Clear filters
        </Button>
      </div>

      <!-- Grid -->
      <template v-else>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <ProductCard
            v-for="product in products"
            :key="product.id"
            :product="product"
          />
        </div>

        <div v-if="!done" class="mt-10 flex justify-center">
          <Button
            variant="outline"
            size="lg"
            class="rounded-full"
            :disabled="loadingMore"
            @click="loadProducts(false)"
          >
            <RefreshCw v-if="loadingMore" class="size-4 animate-spin" />
            {{ loadingMore ? "Loading…" : "Load more" }}
          </Button>
        </div>
      </template>
    </section>
  </div>
</template>
