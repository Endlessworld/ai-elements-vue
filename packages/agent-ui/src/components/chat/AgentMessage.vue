<script setup lang="ts">
import { ref } from 'vue'
import { ChevronDown, ChevronRight, Copy, Check } from 'lucide-vue-next'
import type { ChatMessage, ContentBlock, TextBlock, ReasoningBlock, ToolCallBlock, PlanBlock, PlanEntry } from '@/types/message'
import { cn } from '@/utils/cn'

const props = defineProps<{
  message: ChatMessage
}>()

const reasoningOpen = ref(true)
const copiedId = ref<string | null>(null)

function getTextContent(blocks: ContentBlock[]): string {
  return blocks
    .filter(b => b.type === 'text')
    .map(b => (b as TextBlock).text)
    .join('')
}

function getReasoning(blocks: ContentBlock[]): ReasoningBlock | undefined {
  return blocks.find(b => b.type === 'reasoning') as ReasoningBlock | undefined
}

function getToolCalls(blocks: ContentBlock[]): ToolCallBlock[] {
  return blocks.filter(b => b.type === 'tool_call' || b.type === 'tool_call_update') as ToolCallBlock[]
}

function getPlan(blocks: ContentBlock[]): PlanBlock | undefined {
  return blocks.find(b => b.type === 'plan') as PlanBlock | undefined
}

async function copyText() {
  const text = getTextContent(props.message.content)
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copiedId.value = props.message.id
    setTimeout(() => { copiedId.value = null }, 2000)
  }
  catch {}
}

const statusColor: Record<string, string> = {
  pending: 'bg-amber-500',
  in_progress: 'bg-blue-500',
  completed: 'bg-emerald-500',
  failed: 'bg-red-500',
}

const planStatusIcon: Record<string, string> = {
  pending: '○',
  in_progress: '◌',
  completed: '●',
  failed: '✕',
}

const toolKindIcon: Record<string, string> = {
  read: '📖',
  edit: '✏️',
  search: '🔍',
  execute: '▶',
  think: '🧠',
  fetch: '🌐',
  write: '📝',
  delete: '🗑',
  other: '⚙',
}
</script>

<template>
  <div class="flex gap-3">
    <div
      class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground"
    >
      AI
    </div>
    <div class="min-w-0 flex-1 space-y-3">
      <!-- Plan -->
      <div v-if="getPlan(message.content)" class="rounded-lg border bg-muted/30 p-3">
        <div class="mb-2 text-xs font-medium text-muted-foreground">Plan</div>
        <div class="space-y-1">
          <div
            v-for="(entry, i) in getPlan(message.content)!.entries"
            :key="i"
            class="flex items-center gap-2 text-sm"
          >
            <span :class="statusColor[entry.status] ?? 'bg-gray-400'" class="h-1.5 w-1.5 rounded-full shrink-0" />
            <span class="text-muted-foreground">{{ planStatusIcon[entry.status] ?? '○' }}</span>
            <span :class="cn(entry.status === 'completed' && 'text-muted-foreground line-through')">
              {{ entry.content }}
            </span>
          </div>
        </div>
      </div>

      <!-- Reasoning -->
      <div v-if="getReasoning(message.content)">
        <button
          class="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          @click="reasoningOpen = !reasoningOpen"
        >
          <component :is="reasoningOpen ? ChevronDown : ChevronRight" class="h-3.5 w-3.5" />
          Reasoning
        </button>
        <div v-if="reasoningOpen" class="mt-1 rounded-lg border bg-muted/30 p-3">
          <p class="text-sm text-muted-foreground italic whitespace-pre-wrap">
            {{ getReasoning(message.content)!.text }}
          </p>
        </div>
      </div>

      <!-- Text content -->
      <div class="prose prose-sm dark:prose-invert max-w-none">
        <p v-if="getTextContent(message.content)">
          {{ getTextContent(message.content) }}
        </p>
        <p v-else-if="message.status === 'streaming'" class="text-muted-foreground">
          <span class="inline-block h-4 w-2 animate-pulse bg-current rounded-full" />
        </p>
      </div>

      <!-- Tool calls -->
      <div v-if="getToolCalls(message.content).length" class="space-y-2">
        <div
          v-for="tc in getToolCalls(message.content)"
          :key="tc.toolCallId"
          class="flex items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2 text-sm"
        >
          <span>{{ toolKindIcon[tc.kind] ?? '⚙' }}</span>
          <span class="flex-1 font-medium">{{ tc.title }}</span>
          <span
            :class="cn(
              'rounded-full px-2 py-0.5 text-[10px] font-medium',
              tc.status === 'completed' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
              tc.status === 'in_progress' && 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
              tc.status === 'failed' && 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
              tc.status === 'pending' && 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
            )"
          >
            {{ tc.status.replace('_', ' ') }}
          </span>
        </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center gap-2 text-[10px] text-muted-foreground">
        <span>{{ new Date(message.timestamp).toLocaleTimeString() }}</span>
        <button
          class="inline-flex items-center gap-1 hover:text-foreground"
          @click="copyText"
        >
          <component :is="copiedId === message.id ? Check : Copy" class="h-3 w-3" />
          {{ copiedId === message.id ? 'Copied' : 'Copy' }}
        </button>
        <span v-if="message.status === 'cancelled'" class="text-amber-500 font-medium">Cancelled</span>
        <span v-if="message.status === 'error'" class="text-red-500 font-medium">Error</span>
      </div>
    </div>
  </div>
</template>
