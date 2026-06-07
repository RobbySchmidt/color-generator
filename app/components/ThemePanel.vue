<script setup lang="ts">
import { ArrowLeftRight, Link2, Moon, Palette, RotateCcw, Shuffle, Sun, Unlink, X } from "@lucide/vue"
import { useDark } from "@vueuse/core"
import { ref, watch } from "vue"
import { Button } from "@/components/ui/button"
import { isValidHex, useTheme } from "~/composables/useTheme"

const { bg, accent, linked, contrast, contrastOk, setAccent, setLinked, swap, reset, shuffle } = useTheme()
const isDark = useDark()
const open = ref(false)

// Text fields kept in sync with the live colours; commit only on valid hex.
const bgHex = ref(bg.value)
const accentHex = ref(accent.value)
watch(bg, v => (bgHex.value = v))
watch(accent, v => (accentHex.value = v))

function commitBg() {
  if (linked.value)
    return
  if (isValidHex(bgHex.value))
    bg.value = bgHex.value
  else bgHex.value = bg.value
}
function commitAccent() {
  if (isValidHex(accentHex.value))
    setAccent(accentHex.value)
  else accentHex.value = accent.value
}

const presets = [
  { name: "Mahogany & Ivory", bg: "#fcfcfd", accent: "#561a09" },
  { name: "Graphite & Mint", bg: "#d2e0dd", accent: "#1e2125" },
  { name: "Midnight & Blush", bg: "#f1c5bd", accent: "#0f191d" },
  { name: "Royal & Snow", bg: "#fbfcfc", accent: "#092385" },
]
function applyPreset(p: { bg: string, accent: string }) {
  bg.value = p.bg
  accent.value = p.accent
}
</script>

<template>
  <Teleport to="body">
    <!-- Launcher -->
    <button
      class="bg-primary text-primary-foreground fixed bottom-5 left-5 z-[90] flex size-12 items-center justify-center rounded-full shadow-lg transition hover:scale-105"
      :aria-expanded="open"
      aria-label="Open theme editor"
      @click="open = !open"
    >
      <Palette class="size-5" />
    </button>

    <!-- Panel -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-3 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="translate-y-3 opacity-0"
    >
      <div
        v-if="open"
        class="bg-card text-card-foreground fixed bottom-20 left-5 z-[90] max-h-[80vh] w-[min(92vw,20rem)] overflow-y-auto rounded-2xl border p-5 shadow-2xl"
      >
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h3 class="font-heading flex items-center gap-2 text-base font-bold">
              <Palette class="size-4 text-primary" /> Theme studio
            </h3>
            <p class="text-muted-foreground text-xs">
              The whole shop, from two colours.
            </p>
          </div>
          <button class="text-muted-foreground hover:text-foreground" aria-label="Close" @click="open = false">
            <X class="size-5" />
          </button>
        </div>

        <!-- Colour inputs -->
        <div class="space-y-3">
          <!-- Accent (the colour you drive everything from) -->
          <div class="flex items-center gap-3">
            <input
              type="color"
              :value="accent"
              class="size-11 shrink-0 cursor-pointer rounded-lg border bg-transparent p-0.5"
              aria-label="Accent colour"
              @input="setAccent(($event.target as HTMLInputElement).value)"
            >
            <div class="flex-1">
              <label class="text-muted-foreground text-xs font-medium">Color 2 · accent</label>
              <input
                v-model="accentHex"
                class="border-input h-8 w-full rounded-md border bg-transparent px-2 font-mono text-sm uppercase outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                spellcheck="false"
                @change="commitAccent"
                @keyup.enter="commitAccent"
              >
            </div>
          </div>

          <!-- Link toggle + swap -->
          <div class="flex items-center justify-between">
            <button
              class="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition"
              :class="linked ? 'border-primary/40 bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'"
              :aria-pressed="linked"
              @click="setLinked(!linked)"
            >
              <component :is="linked ? Link2 : Unlink" class="size-3.5" />
              {{ linked ? "Surface auto" : "Surface manual" }}
            </button>
            <button
              class="text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition"
              @click="swap"
            >
              <ArrowLeftRight class="size-3.5" /> Swap
            </button>
          </div>

          <!-- Surface — disabled while linked (auto-derived from the accent) -->
          <div class="flex items-center gap-3" :class="linked ? 'opacity-55' : ''">
            <input
              type="color"
              :value="bg"
              :disabled="linked"
              class="size-11 shrink-0 rounded-lg border bg-transparent p-0.5"
              :class="linked ? 'cursor-not-allowed' : 'cursor-pointer'"
              aria-label="Surface colour"
              @input="bg = ($event.target as HTMLInputElement).value"
            >
            <div class="flex-1">
              <label class="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                Color 1 · surface
                <span v-if="linked" class="text-primary/80">· auto</span>
              </label>
              <input
                v-model="bgHex"
                :disabled="linked"
                class="border-input h-8 w-full rounded-md border bg-transparent px-2 font-mono text-sm uppercase outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed"
                spellcheck="false"
                @change="commitBg"
                @keyup.enter="commitBg"
              >
            </div>
          </div>
        </div>

        <!-- Contrast indicator -->
        <div
          class="mt-4 flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
          :class="contrastOk ? 'text-muted-foreground' : 'border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400'"
        >
          <span>Contrast</span>
          <span class="font-mono font-semibold">
            {{ contrast.toFixed(1) }}:1 · {{ contrastOk ? "good" : "low" }}
          </span>
        </div>

        <!-- Actions -->
        <div class="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" class="w-full" @click="shuffle">
            <Shuffle class="size-4" /> Shuffle
          </Button>
          <Button variant="outline" size="sm" class="w-full" @click="isDark = !isDark">
            <component :is="isDark ? Sun : Moon" class="size-4" />
            {{ isDark ? "Light" : "Dark" }}
          </Button>
        </div>

        <!-- Presets -->
        <div class="mt-5">
          <p class="text-muted-foreground mb-2 text-xs font-medium">
            Presets
          </p>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="p in presets"
              :key="p.name"
              class="hover:border-primary flex items-center gap-2 rounded-lg border p-2 text-left text-xs transition"
              @click="applyPreset(p)"
            >
              <span class="flex shrink-0">
                <span class="size-4 rounded-full ring-1 ring-black/10" :style="{ background: p.bg }" />
                <span class="-ml-1.5 size-4 rounded-full ring-1 ring-black/10" :style="{ background: p.accent }" />
              </span>
              <span class="truncate">{{ p.name }}</span>
            </button>
          </div>
        </div>

        <button
          class="text-muted-foreground hover:text-foreground mt-4 flex w-full items-center justify-center gap-1.5 text-xs transition"
          @click="reset"
        >
          <RotateCcw class="size-3.5" /> Reset to Mahogany &amp; Ivory
        </button>
      </div>
    </Transition>
  </Teleport>
</template>
