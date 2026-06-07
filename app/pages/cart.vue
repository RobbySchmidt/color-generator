<script setup lang="ts">
import { ArrowLeft, Minus, Plus, ShoppingBag, Sparkles, Trash2 } from "@lucide/vue"
import { computed, ref } from "vue"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useCart } from "~/composables/useCart"
import { useToast } from "~/composables/useToast"
import { formatPrice, onImageError } from "~/utils/image"

const { items, count, subtotal, increment, decrement, removeItem, clear } = useCart()
const { toast } = useToast()

const SHIPPING_THRESHOLD = 50
const shipping = computed(() => (subtotal.value === 0 || subtotal.value >= SHIPPING_THRESHOLD ? 0 : 4.99))
const total = computed(() => subtotal.value + shipping.value)

const placing = ref(false)
const placed = ref(false)

async function checkout() {
  placing.value = true
  // Simulated checkout — the demo API has no real order endpoint.
  await new Promise(r => setTimeout(r, 900))
  placing.value = false
  placed.value = true
  clear()
  toast("Order placed!", "Thanks for shopping with AuroraStore.")
}

useHead({ title: "Cart" })
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <NuxtLink to="/" class="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1.5 text-sm transition-colors">
      <ArrowLeft class="size-4" /> Continue shopping
    </NuxtLink>

    <h1 class="font-heading mb-8 text-3xl font-extrabold tracking-tight">
      Shopping Cart
    </h1>

    <!-- Order placed confirmation -->
    <Card v-if="placed" class="mx-auto max-w-lg text-center">
      <CardContent class="flex flex-col items-center gap-4 py-12">
        <div class="flex size-16 items-center justify-center rounded-full bg-primary/10">
          <Sparkles class="size-8 text-primary" />
        </div>
        <h2 class="font-heading text-2xl font-bold">
          Thank you for your order!
        </h2>
        <p class="text-muted-foreground">
          This is a demo store, so no payment was taken and nothing will ship — but it sure felt good.
        </p>
        <NuxtLink to="/">
          <Button size="lg" class="rounded-full">
            Back to shop
          </Button>
        </NuxtLink>
      </CardContent>
    </Card>

    <!-- Empty cart -->
    <div v-else-if="!items.length" class="flex flex-col items-center gap-4 py-20 text-center">
      <div class="flex size-20 items-center justify-center rounded-full bg-muted">
        <ShoppingBag class="size-9 text-muted-foreground" />
      </div>
      <div>
        <p class="text-lg font-semibold">
          Your cart is empty
        </p>
        <p class="text-muted-foreground">
          Looks like you haven't added anything yet.
        </p>
      </div>
      <NuxtLink to="/">
        <Button size="lg" class="rounded-full">
          Browse products
        </Button>
      </NuxtLink>
    </div>

    <!-- Cart contents -->
    <div v-else class="grid gap-8 lg:grid-cols-3">
      <!-- Items -->
      <div class="space-y-4 lg:col-span-2">
        <Card v-for="item in items" :key="item.id" class="p-0">
          <CardContent class="flex gap-4 p-4">
            <NuxtLink
              :to="`/products/${item.id}`"
              class="size-24 shrink-0 overflow-hidden rounded-xl border bg-muted sm:size-28"
            >
              <img
                :src="item.image"
                :alt="item.title"
                class="h-full w-full object-cover"
                @error="onImageError"
              >
            </NuxtLink>

            <div class="flex min-w-0 flex-1 flex-col">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <NuxtLink :to="`/products/${item.id}`" class="hover:text-primary line-clamp-2 font-semibold transition-colors">
                    {{ item.title }}
                  </NuxtLink>
                  <p class="text-muted-foreground text-sm">
                    {{ item.category }}
                  </p>
                </div>
                <button
                  class="text-muted-foreground hover:text-destructive shrink-0 transition-colors"
                  aria-label="Remove item"
                  @click="removeItem(item.id)"
                >
                  <Trash2 class="size-5" />
                </button>
              </div>

              <div class="mt-auto flex items-end justify-between pt-3">
                <div class="flex items-center rounded-full border">
                  <button
                    class="hover:bg-muted flex size-8 items-center justify-center rounded-full transition-colors"
                    aria-label="Decrease quantity"
                    @click="decrement(item.id)"
                  >
                    <Minus class="size-3.5" />
                  </button>
                  <span class="w-8 text-center text-sm font-medium">{{ item.quantity }}</span>
                  <button
                    class="hover:bg-muted flex size-8 items-center justify-center rounded-full transition-colors"
                    aria-label="Increase quantity"
                    @click="increment(item.id)"
                  >
                    <Plus class="size-3.5" />
                  </button>
                </div>
                <div class="text-right">
                  <p class="font-bold">
                    {{ formatPrice(item.price * item.quantity) }}
                  </p>
                  <p class="text-muted-foreground text-xs">
                    {{ formatPrice(item.price) }} each
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <button
          class="text-muted-foreground hover:text-destructive flex items-center gap-1.5 text-sm transition-colors"
          @click="clear"
        >
          <Trash2 class="size-4" /> Clear cart
        </button>
      </div>

      <!-- Summary -->
      <div class="lg:col-span-1">
        <Card class="sticky top-20">
          <CardContent class="space-y-4">
            <h2 class="font-heading text-lg font-bold">
              Order Summary
            </h2>

            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-muted-foreground">Subtotal ({{ count }} item{{ count === 1 ? "" : "s" }})</span>
                <span class="font-medium">{{ formatPrice(subtotal) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">Shipping</span>
                <span class="font-medium">{{ shipping === 0 ? "Free" : formatPrice(shipping) }}</span>
              </div>
              <p v-if="shipping > 0" class="text-muted-foreground text-xs">
                Add {{ formatPrice(SHIPPING_THRESHOLD - subtotal) }} more for free shipping.
              </p>
            </div>

            <Separator />

            <div class="flex items-center justify-between">
              <span class="font-semibold">Total</span>
              <span class="text-2xl font-bold">{{ formatPrice(total) }}</span>
            </div>

            <Button
              size="lg"
              class="w-full rounded-full shadow-lg shadow-primary/20"
              :disabled="placing"
              @click="checkout"
            >
              {{ placing ? "Placing order…" : "Checkout" }}
            </Button>
            <p class="text-muted-foreground text-center text-xs">
              Secure demo checkout · no real payment
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
