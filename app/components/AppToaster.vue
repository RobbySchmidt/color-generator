<script setup lang="ts">
import { CircleCheck } from "@lucide/vue"
import { useToast } from "~/composables/useToast"

const { toasts, dismiss } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
      <TransitionGroup
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="translate-y-2 opacity-0 sm:translate-x-4 sm:translate-y-0"
        enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
        leave-active-class="transition duration-200 ease-in absolute"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0 translate-x-4"
      >
        <div
          v-for="t in toasts"
          :key="t.id"
          class="bg-card text-card-foreground pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg"
          role="status"
          @click="dismiss(t.id)"
        >
          <CircleCheck class="mt-0.5 size-5 shrink-0 text-primary" />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold">
              {{ t.title }}
            </p>
            <p v-if="t.description" class="text-muted-foreground truncate text-xs">
              {{ t.description }}
            </p>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
