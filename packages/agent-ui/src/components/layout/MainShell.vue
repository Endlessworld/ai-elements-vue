<script setup lang="ts">
import type { InitializeResponse } from '@agentclientprotocol/sdk'
import type { ConnectionStatus } from '@/types/acp'
import type { ChatMessage } from '@/types/message'
import MainHeader from '@/components/layout/MainHeader.vue'
import ChatView from '@/components/chat/ChatView.vue'
import { cn } from '@/utils/cn'

defineProps<{
  sidebarOpen: boolean
  status: ConnectionStatus
  agentInfo: InitializeResponse | null
  isPrompting: boolean
  sessionId: string | null
  messages: ChatMessage[]
}>()

const emit = defineEmits<{
  (e: 'toggle-sidebar'): void
  (e: 'create-session', cwd?: string): void
  (e: 'close-session'): void
  (e: 'send-prompt', text: string): void
  (e: 'cancel-prompt'): void
}>()
</script>

<template>
  <div :class="cn('flex flex-1 flex-col overflow-hidden')">
    <MainHeader
      :sidebar-open="sidebarOpen"
      :status="status"
      :agent-info="agentInfo"
      :session-id="sessionId"
      @toggle-sidebar="$emit('toggle-sidebar')"
      @create-session="emit('create-session')"
      @close-session="emit('close-session')"
    />
    <ChatView
      :status="status"
      :is-prompting="isPrompting"
      :has-session="!!sessionId"
      :messages="messages"
      @send-prompt="emit('send-prompt', $event)"
      @cancel-prompt="emit('cancel-prompt')"
    />
  </div>
</template>
