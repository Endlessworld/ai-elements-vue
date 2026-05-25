<script setup lang="ts">
import type { ConnectionStatus } from '@/types/acp'
import { cn } from '@/utils/cn'

defineProps<{
  status: ConnectionStatus
  error: string | null
}>()
</script>

<template>
  <div
    :class="cn(
      'flex items-center gap-2 rounded-lg border px-3 py-2 text-xs',
      status === 'connected' && 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-400',
      status === 'connecting' && 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-400',
      status === 'disconnected' && 'border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400',
      status === 'error' && 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400',
    )"
  >
    <span
      :class="cn(
        'h-2 w-2 rounded-full',
        status === 'connected' && 'bg-emerald-500',
        status === 'connecting' && 'bg-amber-500',
        status === 'disconnected' && 'bg-gray-400',
        status === 'error' && 'bg-red-500',
      )"
    />
    <span class="capitalize">{{ status }}</span>
    <span v-if="error" class="ml-1 text-[10px] opacity-75">- {{ error }}</span>
  </div>
</template>
