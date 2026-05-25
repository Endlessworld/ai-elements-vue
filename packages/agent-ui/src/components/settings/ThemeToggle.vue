<script setup lang="ts">
import { Sun, Moon, Monitor } from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'
import { cn } from '@/utils/cn'

const { theme, setTheme } = useTheme()

const options = [
  { value: 'light' as const, icon: Sun, label: 'Light' },
  { value: 'dark' as const, icon: Moon, label: 'Dark' },
  { value: 'system' as const, icon: Monitor, label: 'System' },
]
</script>

<template>
  <div class="flex items-center gap-1 rounded-lg border sidebar-border p-0.5">
    <button
      v-for="opt in options"
      :key="opt.value"
      :class="cn(
        'inline-flex h-7 flex-1 items-center justify-center rounded-md text-xs transition-colors',
        theme === opt.value
          ? 'bg-accent text-accent-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground',
      )"
      @click="setTheme(opt.value)"
    >
      <component :is="opt.icon" class="h-3.5 w-3.5" />
      <span class="ml-1.5 sr-only">{{ opt.label }}</span>
    </button>
  </div>
</template>
