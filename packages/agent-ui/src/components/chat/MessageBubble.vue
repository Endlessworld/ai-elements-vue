<script setup lang="ts">
import type { ChatMessage, ContentBlock, TextBlock, ReasoningBlock, ToolCallBlock, PlanBlock } from '@/types/message'
import UserMessage from '@/components/chat/UserMessage.vue'
import AgentMessage from '@/components/chat/AgentMessage.vue'

defineProps<{
  message: ChatMessage
}>()
</script>

<template>
  <div>
    <UserMessage v-if="message.role === 'user'" :message="message" />
    <AgentMessage v-else :message="message" />
  </div>
</template>
