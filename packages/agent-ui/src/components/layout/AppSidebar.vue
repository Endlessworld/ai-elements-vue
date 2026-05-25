<script setup lang="ts">
import { ref } from 'vue'
import type { InitializeResponse } from '@agentclientprotocol/sdk'
import type { ConnectionStatus as AcpConnStatus } from '@/types/acp'
import ConnectionStatusBadge from '@/components/agent/ConnectionStatus.vue'
import ThemeToggle from '@/components/settings/ThemeToggle.vue'
import { cn } from '@/utils/cn'

const props = defineProps<{
  open: boolean
  status: AcpConnStatus
  agentInfo: InitializeResponse | null
  error: string | null
}>()

const emit = defineEmits<{
  (e: 'connect', url: string): void
  (e: 'disconnect'): void
}>()

const connectUrl = ref('ws://localhost:8080/acp')

function handleConnect() {
  emit('connect', connectUrl.value)
}
</script>

<template>
  <aside
    :class="cn(
      'flex h-full flex-col border-r sidebar-border sidebar-background transition-all duration-200',
      open ? 'w-72' : 'w-0 overflow-hidden',
    )"
  >
    <div v-if="open" class="flex h-full flex-col">
      <div class="flex items-center justify-between border-b sidebar-border px-4 py-3">
        <h1 class="text-sm font-semibold sidebar-foreground">Agent UI</h1>
      </div>

      <div class="flex-1 overflow-y-auto px-3 py-4">
        <ConnectionStatusBadge :status="status" :error="error" />

        <div v-if="status === 'disconnected'" class="mt-4 space-y-3">
          <div class="space-y-2">
            <label class="text-xs font-medium text-muted-foreground">Agent URL</label>
            <input
              v-model="connectUrl"
              type="text"
              placeholder="ws://localhost:8080/acp"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button
            class="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            @click="handleConnect"
          >
            Connect
          </button>
        </div>

        <div v-else-if="status === 'error'" class="mt-4 space-y-3">
          <div class="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
            Connection failed. Check the agent URL and try again.
          </div>
          <div class="space-y-2">
            <label class="text-xs font-medium text-muted-foreground">Agent URL</label>
            <input
              v-model="connectUrl"
              type="text"
              placeholder="ws://localhost:8080/acp"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button
            class="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            @click="handleConnect"
          >
            Retry
          </button>
        </div>

        <div v-else-if="status === 'connecting'" class="mt-4">
          <div class="flex items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-400">
            <span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Connecting to agent...
          </div>
        </div>

        <div v-else class="mt-4 space-y-3">
          <div
            class="rounded-lg border sidebar-border bg-background/50 p-3 text-xs text-muted-foreground leading-relaxed"
          >
            <div class="mb-1 font-medium text-foreground">Agent Capabilities</div>
            <div v-if="agentInfo" class="space-y-1">
              <div v-if="agentInfo.agentInfo">
                {{ agentInfo.agentInfo.name }} v{{ agentInfo.agentInfo.version }}
              </div>
              <div class="flex flex-wrap gap-1.5 mt-2">
                <span
                  v-if="agentInfo.agentCapabilities?.promptCapabilities?.image"
                  class="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium"
                >Image</span>
                <span
                  v-if="agentInfo.agentCapabilities?.promptCapabilities?.audio"
                  class="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium"
                >Audio</span>
                <span
                  v-if="agentInfo.agentCapabilities?.sessionCapabilities?.fork"
                  class="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium"
                >Fork</span>
                <span
                  v-if="agentInfo.agentCapabilities?.sessionCapabilities?.list"
                  class="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium"
                >History</span>
              </div>
            </div>
          </div>

          <button
            class="inline-flex w-full items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            @click="$emit('disconnect')"
          >
            Disconnect
          </button>
        </div>
      </div>

      <div class="border-t sidebar-border p-3">
        <ThemeToggle />
      </div>
    </div>
  </aside>
</template>
