<script setup lang="ts">
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
</script>

<template>
  <Card class="overflow-hidden p-0 gap-0">
    <Skeleton class="aspect-square w-full rounded-none" />
    <div class="flex flex-col gap-3 p-4">
      <Skeleton class="h-4 w-3/4" />
      <Skeleton class="h-4 w-1/2" />
      <div class="mt-1 flex items-center justify-between">
        <Skeleton class="h-6 w-16" />
        <Skeleton class="size-9 rounded-full" />
      </div>
    </div>
  </Card>
</template>
