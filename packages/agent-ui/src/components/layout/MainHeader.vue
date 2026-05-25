<script setup lang="ts">
import type { InitializeResponse } from '@agentclientprotocol/sdk'
import type { ConnectionStatus } from '@/types/acp'
import { PanelLeft } from 'lucide-vue-next'

defineProps<{
  sidebarOpen: boolean
  status: ConnectionStatus
  agentInfo: InitializeResponse | null
  sessionId: string | null
}>()

const emit = defineEmits<{
  (e: 'toggle-sidebar'): void
  (e: 'create-session'): void
  (e: 'close-session'): void
}>()
</script>

<template>
  <header class="flex h-12 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur">
    <button
      class="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      @click="emit('toggle-sidebar')"
    >
      <PanelLeft class="h-4 w-4" />
    </button>

    <div v-if="status === 'connected' && agentInfo" class="flex items-center gap-2 text-sm">
      <span class="h-2 w-2 rounded-full bg-emerald-500" />
      <span class="font-medium">{{ agentInfo.agentInfo?.name ?? 'Agent' }}</span>
      <span v-if="sessionId" class="text-xs text-muted-foreground">
        Session: {{ sessionId.slice(0, 8) }}
      </span>
    </div>

    <div v-else-if="status === 'connecting'" class="flex items-center gap-2 text-sm text-muted-foreground">
      <span class="h-2 w-2 rounded-full bg-amber-500" />
      Connecting...
    </div>

    <div v-else class="text-sm text-muted-foreground">Disconnected</div>

    <div class="ml-auto flex items-center gap-2">
      <button
        v-if="status === 'connected' && !sessionId"
        class="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
        @click="emit('create-session')"
      >
        New Session
      </button>
      <button
        v-if="sessionId"
        class="inline-flex h-8 items-center rounded-md border border-input px-3 text-xs font-medium hover:bg-accent hover:text-accent-foreground"
        @click="emit('close-session')"
      >
        Close Session
      </button>
    </div>
  </header>
</template>
