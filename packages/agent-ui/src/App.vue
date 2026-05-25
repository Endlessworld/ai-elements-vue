<script setup lang="ts">
import { provide, ref } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { useAcpConnection } from '@/composables/useAcpConnection'
import { useAcpSession } from '@/composables/useAcpSession'
import { useConversation } from '@/composables/useConversation'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import MainShell from '@/components/layout/MainShell.vue'

useTheme()

const conversation = useConversation()
const { connection, status, agentInfo, error, connect, disconnect, setHandlers } = useAcpConnection()
const {
  currentSession,
  sessionId,
  isCreating,
  isPrompting,
  createSession,
  closeSession,
  sendPrompt,
  cancelPrompt,
} = useAcpSession(connection, conversation)

const { messages } = conversation

setHandlers({
  onSessionUpdate(update, _sessionId) {
    conversation.handleSessionUpdate(update)
  },
  onDisconnected() {
    conversation.cancelAssistantTurn()
  },
})

provide('acp-connection', { connection, status, agentInfo, error, connect, disconnect })
provide('acp-session', {
  currentSession, sessionId, isCreating, isPrompting,
  createSession, closeSession, sendPrompt, cancelPrompt,
})
provide('conversation', conversation)

const sidebarOpen = ref(true)
</script>

<template>
  <div class="flex h-dvh w-full overflow-hidden">
    <AppSidebar
      :open="sidebarOpen"
      :status="status"
      :agent-info="agentInfo"
      :error="error"
      @connect="connect"
      @disconnect="disconnect"
    />
    <MainShell
      :sidebar-open="sidebarOpen"
      :status="status"
      :agent-info="agentInfo"
      :is-prompting="isPrompting"
      :session-id="sessionId"
      :messages="messages"
      @toggle-sidebar="sidebarOpen = !sidebarOpen"
      @create-session="createSession"
      @close-session="closeSession"
      @send-prompt="sendPrompt"
      @cancel-prompt="cancelPrompt"
    />
  </div>
  <Toaster position="bottom-right" rich-colors />
</template>
