<script setup lang="ts">
import { Minus, Plus, ShoppingBag, Trash2 } from "@lucide/vue"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useCart } from "~/composables/useCart"
import { formatPrice, onImageError } from "~/utils/image"

const { items, count, subtotal, isCartOpen, increment, decrement, removeItem, clear } = useCart()
</script>

<template>
  <Sheet v-model:open="isCartOpen">
    <SheetContent side="right" class="w-full p-0 sm:max-w-md">
      <SheetHeader class="border-b">
        <SheetTitle class="font-heading flex items-center gap-2 text-lg">
          <ShoppingBag class="size-5 text-primary" />
          Your Cart
          <span class="text-muted-foreground font-normal">({{ count }})</span>
        </SheetTitle>
        <SheetDescription>Review your items before checkout.</SheetDescription>
      </SheetHeader>

      <!-- Empty state -->
      <div v-if="!items.length" class="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <div class="flex size-20 items-center justify-center rounded-full bg-muted">
          <ShoppingBag class="size-9 text-muted-foreground" />
        </div>
        <div>
          <p class="font-semibold">
            Your cart is empty
          </p>
          <p class="text-muted-foreground text-sm">
            Add some products to get started.
          </p>
        </div>
        <Button variant="outline" @click="isCartOpen = false">
          Continue shopping
        </Button>
      </div>

      <!-- Items -->
      <div v-else class="flex-1 space-y-4 overflow-y-auto px-6 py-4">
        <div
          v-for="item in items"
          :key="item.id"
          class="flex gap-3"
        >
          <NuxtLink
            :to="`/products/${item.id}`"
            class="size-20 shrink-0 overflow-hidden rounded-lg border bg-muted"
            @click="isCartOpen = false"
          >
            <img
              :src="item.image"
              :alt="item.title"
              class="h-full w-full object-cover"
              @error="onImageError"
            >
          </NuxtLink>

          <div class="flex min-w-0 flex-1 flex-col">
            <div class="flex items-start justify-between gap-2">
              <p class="line-clamp-2 text-sm font-medium leading-snug">
                {{ item.title }}
              </p>
              <button
                class="text-muted-foreground hover:text-destructive transition-colors"
                aria-label="Remove item"
                @click="removeItem(item.id)"
              >
                <Trash2 class="size-4" />
              </button>
            </div>
            <p class="text-muted-foreground text-xs">
              {{ item.category }}
            </p>

            <div class="mt-auto flex items-center justify-between pt-2">
              <div class="flex items-center rounded-full border">
                <button
                  class="hover:bg-muted flex size-7 items-center justify-center rounded-full transition-colors"
                  aria-label="Decrease quantity"
                  @click="decrement(item.id)"
                >
                  <Minus class="size-3.5" />
                </button>
                <span class="w-7 text-center text-sm font-medium">{{ item.quantity }}</span>
                <button
                  class="hover:bg-muted flex size-7 items-center justify-center rounded-full transition-colors"
                  aria-label="Increase quantity"
                  @click="increment(item.id)"
                >
                  <Plus class="size-3.5" />
                </button>
              </div>
              <span class="text-sm font-semibold">{{ formatPrice(item.price * item.quantity) }}</span>
            </div>
          </div>
        </div>

        <button
          class="text-muted-foreground hover:text-destructive flex items-center gap-1.5 pt-2 text-xs transition-colors"
          @click="clear"
        >
          <Trash2 class="size-3.5" /> Clear cart
        </button>
      </div>

      <SheetFooter v-if="items.length" class="border-t">
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted-foreground">Subtotal</span>
          <span class="text-lg font-bold">{{ formatPrice(subtotal) }}</span>
        </div>
        <p class="text-muted-foreground text-xs">
          Shipping &amp; taxes calculated at checkout.
        </p>
        <Separator class="my-1" />
        <NuxtLink to="/cart" @click="isCartOpen = false">
          <Button class="w-full" size="lg">
            View cart &amp; checkout
          </Button>
        </NuxtLink>
        <Button variant="ghost" class="w-full" @click="isCartOpen = false">
          Continue shopping
        </Button>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
