<script setup lang="ts">
import type { InitializeResponse } from '@agentclientprotocol/sdk'

defineProps<{
  agentInfo: InitializeResponse | null
}>()
</script>

<template>
  <div v-if="agentInfo?.agentInfo" class="text-xs text-muted-foreground">
    <span class="font-medium text-foreground">{{ agentInfo.agentInfo.name }}</span>
    v{{ agentInfo.agentInfo.version }}
  </div>
</template>
