<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { ArrowDown } from 'lucide-vue-next'
import type { ChatMessage } from '@/types/message'
import MessageBubble from '@/components/chat/MessageBubble.vue'

const props = defineProps<{
  messages: ChatMessage[]
  isStreaming: boolean
}>()

const scrollContainer = ref<HTMLElement | null>(null)
const showScrollButton = ref(false)

function scrollToBottom(force = false) {
  if (!scrollContainer.value) return
  const el = scrollContainer.value
  if (force || el.scrollHeight - el.scrollTop - el.clientHeight < 300) {
    nextTick(() => {
      el.scrollTop = el.scrollHeight
    })
  }
}

function onScroll() {
  if (!scrollContainer.value) return
  const el = scrollContainer.value
  showScrollButton.value = el.scrollHeight - el.scrollTop - el.clientHeight > 400
}

watch(() => props.messages.length, () => scrollToBottom(), { deep: false })
watch(() => props.isStreaming, () => {
  if (props.isStreaming) scrollToBottom()
})
</script>

<template>
  <div
    ref="scrollContainer"
    class="flex-1 overflow-y-auto px-4 py-6"
    @scroll="onScroll"
  >
    <div class="mx-auto max-w-3xl space-y-6">
      <MessageBubble
        v-for="msg in messages"
        :key="msg.id"
        :message="msg"
      />
    </div>
    <button
      v-if="showScrollButton"
      class="sticky bottom-4 left-1/2 -translate-x-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border bg-background shadow-md hover:bg-accent"
      @click="scrollToBottom(true)"
    >
      <ArrowDown class="h-4 w-4" />
    </button>
  </div>
</template>
