<script setup lang="ts">
import type { Product } from "~/types/store"
import { Plus } from "@lucide/vue"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useCart } from "~/composables/useCart"
import { useToast } from "~/composables/useToast"
import { formatPrice, onImageError, primaryImage } from "~/utils/image"

const props = defineProps<{ product: Product }>()

const { addItem, openCart } = useCart()
const { toast } = useToast()

function add() {
  addItem(props.product, 1)
  toast("Added to cart", props.product.title)
}
</script>

<template>
  <Card class="group relative overflow-hidden p-0 gap-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
    <NuxtLink
      :to="`/products/${product.id}`"
      class="relative block aspect-square overflow-hidden bg-muted"
    >
      <img
        :src="primaryImage(product.images)"
        :alt="product.title"
        loading="lazy"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        @error="onImageError"
      >
      <Badge
        variant="secondary"
        class="absolute left-3 top-3 bg-background/80 backdrop-blur border-0 shadow-sm"
      >
        {{ product.category?.name || "Uncategorized" }}
      </Badge>
    </NuxtLink>

    <div class="flex flex-1 flex-col gap-3 p-4">
      <NuxtLink :to="`/products/${product.id}`" class="block">
        <h3 class="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-primary">
          {{ product.title }}
        </h3>
      </NuxtLink>

      <div class="mt-auto flex items-center justify-between gap-2 pt-1">
        <span class="text-lg font-bold tracking-tight">{{ formatPrice(product.price) }}</span>
        <Button size="icon" class="rounded-full shadow-sm" aria-label="Add to cart" @click="add">
          <Plus class="size-4" />
        </Button>
      </div>
    </div>
  </Card>
</template>
