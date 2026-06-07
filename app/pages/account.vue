<script setup lang="ts">
import type { User } from "~/types/store"
import { Check, LogOut, ShieldCheck, UserRound } from "@lucide/vue"
import { ref } from "vue"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "~/composables/useAuth"
import { useStoreApi } from "~/composables/useStoreApi"
import { useToast } from "~/composables/useToast"
import { onImageError } from "~/utils/image"

const api = useStoreApi()
const { currentUser, isLoggedIn, signIn, signOut } = useAuth()
const { toast } = useToast()

const users = ref<User[]>([])
const pending = ref(true)

async function loadUsers() {
  pending.value = true
  try {
    users.value = await api.getUsers(8)
  }
  catch {
    users.value = []
  }
  finally {
    pending.value = false
  }
}

function choose(user: User) {
  signIn(user)
  toast("Signed in", `Welcome, ${user.name}!`)
}

function leave() {
  const name = currentUser.value?.name
  signOut()
  toast("Signed out", name ? `See you, ${name}.` : undefined)
}

onMounted(loadUsers)

useHead({ title: "Account" })
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-heading text-3xl font-extrabold tracking-tight">
      Account
    </h1>
    <p class="text-muted-foreground mt-2">
      Pick a demo account to sign in. These users come straight from the Fake Store API.
    </p>

    <!-- Signed in -->
    <Card v-if="isLoggedIn && currentUser" class="mt-8">
      <CardContent class="flex flex-col items-center gap-4 py-8 text-center sm:flex-row sm:text-left">
        <img
          :src="currentUser.avatar"
          :alt="currentUser.name"
          class="size-20 rounded-full border-2 border-primary object-cover"
          @error="onImageError"
        >
        <div class="flex-1">
          <div class="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h2 class="font-heading text-xl font-bold">
              {{ currentUser.name }}
            </h2>
            <Badge variant="secondary" class="capitalize">
              <ShieldCheck class="size-3" /> {{ currentUser.role }}
            </Badge>
          </div>
          <p class="text-muted-foreground text-sm">
            {{ currentUser.email }}
          </p>
        </div>
        <Button variant="outline" class="rounded-full" @click="leave">
          <LogOut class="size-4" /> Sign out
        </Button>
      </CardContent>
    </Card>

    <!-- Picker -->
    <div class="mt-8">
      <h2 class="mb-4 flex items-center gap-2 text-sm font-semibold">
        <UserRound class="size-4" /> {{ isLoggedIn ? "Switch account" : "Choose a demo account" }}
      </h2>

      <div v-if="pending" class="grid gap-4 sm:grid-cols-2">
        <Skeleton v-for="n in 4" :key="n" class="h-24 w-full rounded-xl" />
      </div>

      <div v-else class="grid gap-4 sm:grid-cols-2">
        <button
          v-for="user in users"
          :key="user.id"
          class="bg-card hover:border-primary hover:shadow-md flex items-center gap-4 rounded-xl border p-4 text-left transition-all"
          :class="currentUser?.id === user.id ? 'border-primary ring-2 ring-primary/20' : ''"
          @click="choose(user)"
        >
          <img
            :src="user.avatar"
            :alt="user.name"
            class="size-14 shrink-0 rounded-full border object-cover"
            @error="onImageError"
          >
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold">
              {{ user.name }}
            </p>
            <p class="text-muted-foreground truncate text-sm">
              {{ user.email }}
            </p>
            <Badge variant="outline" class="mt-1 capitalize">
              {{ user.role }}
            </Badge>
          </div>
          <Check v-if="currentUser?.id === user.id" class="size-5 shrink-0 text-primary" />
        </button>
      </div>
    </div>
  </div>
</template>
