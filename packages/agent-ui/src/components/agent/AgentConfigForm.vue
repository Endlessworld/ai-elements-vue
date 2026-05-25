<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'connect', url: string): void
}>()

const url = ref('ws://localhost:8080/acp')

function handleSubmit() {
  if (url.value.trim()) {
    emit('connect', url.value.trim())
  }
}
</script>

<template>
  <div class="space-y-3">
    <div class="space-y-2">
      <label class="text-xs font-medium text-muted-foreground">WebSocket URL</label>
      <input
        v-model="url"
        type="text"
        placeholder="ws://localhost:8080/acp"
        class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
    <button
      class="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      @click="handleSubmit"
    >
      Connect
    </button>
  </div>
</template>
