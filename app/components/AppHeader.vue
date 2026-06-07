<script setup lang="ts">
import { Moon, Search, ShoppingBag, Sparkles, Sun, UserRound } from "@lucide/vue"
import { useDark, useToggle } from "@vueuse/core"
import { ref } from "vue"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "~/composables/useAuth"
import { useCart } from "~/composables/useCart"
import { onImageError } from "~/utils/image"

const router = useRouter()
const route = useRoute()
const { count, openCart } = useCart()
const { currentUser } = useAuth()

const isDark = useDark()
const toggleDark = useToggle(isDark)

const search = ref((route.query.q as string) ?? "")

function submitSearch() {
  router.push({ path: "/", query: search.value ? { q: search.value } : {} })
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
      <!-- Logo -->
      <NuxtLink to="/" class="flex shrink-0 items-center gap-2">
        <span class="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30">
          <Sparkles class="size-5" />
        </span>
        <span class="font-heading hidden text-lg font-extrabold tracking-tight sm:inline">
          Aurora<span class="text-gradient">Store</span>
        </span>
      </NuxtLink>

      <!-- Search -->
      <form class="relative ml-auto w-full max-w-md" @submit.prevent="submitSearch">
        <Search class="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          v-model="search"
          type="search"
          placeholder="Search products…"
          class="h-10 rounded-full pl-9"
        />
      </form>

      <!-- Actions -->
      <div class="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          class="rounded-full"
          aria-label="Toggle dark mode"
          @click="toggleDark()"
        >
          <Moon v-if="!isDark" class="size-5" />
          <Sun v-else class="size-5" />
        </Button>

        <NuxtLink to="/account" aria-label="Account">
          <Button variant="ghost" size="icon" class="rounded-full">
            <ClientOnly>
              <img
                v-if="currentUser"
                :src="currentUser.avatar"
                :alt="currentUser.name"
                class="size-6 rounded-full object-cover"
                @error="onImageError"
              >
              <UserRound v-else class="size-5" />
              <template #fallback>
                <UserRound class="size-5" />
              </template>
            </ClientOnly>
          </Button>
        </NuxtLink>

        <Button
          variant="ghost"
          size="icon"
          class="relative rounded-full"
          aria-label="Open cart"
          @click="openCart"
        >
          <ShoppingBag class="size-5" />
          <ClientOnly>
            <span
              v-if="count > 0"
              class="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
            >
              {{ count > 99 ? "99+" : count }}
            </span>
          </ClientOnly>
        </Button>
      </div>
    </div>
  </header>
</template>
