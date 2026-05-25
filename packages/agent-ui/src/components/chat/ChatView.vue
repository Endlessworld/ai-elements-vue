<script setup lang="ts">
import type { ConnectionStatus } from '@/types/acp'
import type { ChatMessage } from '@/types/message'
import MessageList from '@/components/chat/MessageList.vue'
import PromptInput from '@/components/chat/PromptInput.vue'
import EmptyState from '@/components/chat/EmptyState.vue'

defineProps<{
  status: ConnectionStatus
  isPrompting: boolean
  hasSession: boolean
  messages: ChatMessage[]
}>()

const emit = defineEmits<{
  (e: 'send-prompt', text: string): void
  (e: 'cancel-prompt'): void
}>()
</script>

<template>
  <div class="flex flex-1 flex-col overflow-hidden">
    <div v-if="status !== 'connected' || !hasSession" class="flex flex-1 items-center justify-center">
      <EmptyState :status="status" :has-session="hasSession" />
    </div>
    <MessageList
      v-else-if="messages.length === 0 && !isPrompting"
      :messages="messages"
      :is-streaming="isPrompting"
      class="flex-1"
    />
    <MessageList
      v-else
      :messages="messages"
      :is-streaming="isPrompting"
      class="flex-1"
    />
    <PromptInput
      :disabled="!hasSession"
      :is-prompting="isPrompting"
      @send="emit('send-prompt', $event)"
      @cancel="emit('cancel-prompt')"
    />
  </div>
</template>
