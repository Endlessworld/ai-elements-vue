<script setup lang="ts">
import { MessageCircle, Plug, WifiOff } from 'lucide-vue-next'
import type { ConnectionStatus } from '@/types/acp'

defineProps<{
  status: ConnectionStatus
  hasSession: boolean
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-3 text-center px-6 max-w-sm">
    <div v-if="status === 'disconnected'" class="rounded-full bg-muted p-4">
      <Plug class="h-8 w-8 text-muted-foreground" />
    </div>
    <div v-else-if="status === 'connecting'" class="rounded-full bg-muted p-4">
      <WifiOff class="h-8 w-8 text-muted-foreground" />
    </div>
    <div v-else class="rounded-full bg-muted p-4">
      <MessageCircle class="h-8 w-8 text-muted-foreground" />
    </div>

    <h2 class="text-lg font-semibold text-foreground">
      <span v-if="status === 'disconnected'">Connect to an Agent</span>
      <span v-else-if="status === 'connecting'">Connecting...</span>
      <span v-else-if="!hasSession">Start a Session</span>
      <span v-else>No Messages Yet</span>
    </h2>

    <p class="text-sm text-muted-foreground leading-relaxed">
      <span v-if="status === 'disconnected'">
        Enter the agent's WebSocket URL in the sidebar and click Connect.
      </span>
      <span v-else-if="status === 'connecting'">
        Establishing connection with the ACP agent...
      </span>
      <span v-else-if="!hasSession">
        Click "New Session" in the header to start a conversation.
      </span>
      <span v-else>
        Send a message to start interacting with the agent.
      </span>
    </p>
  </div>
</template>
