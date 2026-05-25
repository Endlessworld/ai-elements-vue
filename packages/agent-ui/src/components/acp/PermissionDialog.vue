<script setup lang="ts">
import type { PermissionOption } from '@/types/message'

defineProps<{
  open: boolean
  title: string
  kind: string
  options: PermissionOption[]
}>()

const emit = defineEmits<{
  (e: 'respond', optionId: string): void
  (e: 'close'): void
}>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      @click.self="$emit('close')"
    >
      <div class="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg">
        <h3 class="text-sm font-semibold text-foreground">Permission Request</h3>
        <p class="mt-2 text-sm text-muted-foreground">{{ title }}</p>
        <p class="mt-1 text-xs text-muted-foreground">Kind: {{ kind }}</p>

        <div class="mt-4 flex flex-col gap-2">
          <button
            v-for="opt in options"
            :key="opt.optionId"
            class="inline-flex items-center justify-center rounded-lg border border-input px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            @click="$emit('respond', opt.optionId)"
          >
            {{ opt.name }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
