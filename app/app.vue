<script setup lang="ts">
useHead({
  htmlAttrs: { lang: "en" },
  titleTemplate: title => (title ? `${title} · AuroraStore` : "AuroraStore — Modern Online Shop"),
  meta: [
    { name: "viewport", content: "width=device-width, initial-scale=1" },
    { name: "description", content: "AuroraStore — a modern demo storefront built with Nuxt 4, Tailwind and shadcn." },
  ],
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <NuxtRouteAnnouncer />
    <AppHeader />
    <main class="flex-1">
      <NuxtPage />
    </main>
    <AppFooter />
    <CartSheet />
    <AppToaster />
    <ClientOnly>
      <ThemePanel />
    </ClientOnly>
  </div>
</template>
