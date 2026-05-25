<script setup lang="ts">
import type { ChatMessage } from '@/types/message'

defineProps<{
  message: ChatMessage
}>()
</script>

<template>
  <div class="flex justify-end gap-3">
    <div class="max-w-[80%] space-y-1">
      <div
        class="rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground"
      >
        <p v-for="(block, i) in message.content.filter(b => b.type === 'text')" :key="i">
          {{ (block as any).text }}
        </p>
      </div>
      <div class="text-right text-[10px] text-muted-foreground">
        {{ new Date(message.timestamp).toLocaleTimeString() }}
      </div>
    </div>
  </div>
</template>
