<script setup lang="ts">
import { Sparkles } from "@lucide/vue"

const year = new Date().getFullYear()
</script>

<template>
  <footer class="mt-24 border-t bg-muted/30">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <span class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles class="size-4" />
            </span>
            <span class="font-heading text-base font-extrabold">
              Aurora<span class="text-gradient">Store</span>
            </span>
          </div>
          <p class="text-muted-foreground max-w-xs text-sm">
            A modern demo storefront built with Nuxt 4, Tailwind &amp; shadcn — powered by the Platzi Fake Store API.
          </p>
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold">
            Shop
          </h4>
          <ul class="text-muted-foreground space-y-2 text-sm">
            <li><NuxtLink to="/" class="hover:text-foreground transition-colors">All products</NuxtLink></li>
            <li><NuxtLink to="/cart" class="hover:text-foreground transition-colors">Cart</NuxtLink></li>
            <li><NuxtLink to="/account" class="hover:text-foreground transition-colors">Account</NuxtLink></li>
            <li><NuxtLink to="/mockups" class="hover:text-foreground transition-colors">Style mockups</NuxtLink></li>
            <li><NuxtLink to="/color-variants" class="hover:text-foreground transition-colors">Color variants</NuxtLink></li>
          </ul>
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold">
            Company
          </h4>
          <ul class="text-muted-foreground space-y-2 text-sm">
            <li><span class="cursor-default">About</span></li>
            <li><span class="cursor-default">Careers</span></li>
            <li><span class="cursor-default">Contact</span></li>
          </ul>
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold">
            Support
          </h4>
          <ul class="text-muted-foreground space-y-2 text-sm">
            <li><span class="cursor-default">Shipping</span></li>
            <li><span class="cursor-default">Returns</span></li>
            <li><span class="cursor-default">FAQ</span></li>
          </ul>
        </div>
      </div>

      <div class="text-muted-foreground mt-10 border-t pt-6 text-center text-xs">
        © {{ year }} AuroraStore. Demo project — not a real shop.
      </div>
    </div>
  </footer>
</template>
