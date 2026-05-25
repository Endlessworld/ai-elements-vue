<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { ArrowUp, Square } from 'lucide-vue-next'

const props = defineProps<{
  disabled: boolean
  isPrompting: boolean
}>()

const emit = defineEmits<{
  (e: 'send', text: string): void
  (e: 'cancel'): void
}>()

const input = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

function autoResize() {
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = `${Math.min(textareaRef.value.scrollHeight, 200)}px`
  }
}

watch(input, autoResize)

function handleSend() {
  const text = input.value.trim()
  if (!text || props.isPrompting) return
  emit('send', text)
  input.value = ''
  nextTick(autoResize)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    handleSend()
  }
  if (e.key === 'Escape' && props.isPrompting) {
    emit('cancel')
  }
}

function focusInput() {
  textareaRef.value?.focus()
}

defineExpose({ focusInput })
</script>

<template>
  <div class="border-t border-border bg-background px-4 py-3">
    <div class="mx-auto flex max-w-3xl items-end gap-2">
      <textarea
        ref="textareaRef"
        v-model="input"
        :disabled="disabled || isPrompting"
        rows="1"
        placeholder="Send a message... (Ctrl+Enter to send)"
        class="max-h-[200px] flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        @keydown="handleKeydown"
      />
      <button
        v-if="!isPrompting"
        :disabled="disabled || !input.trim()"
        class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
        @click="handleSend"
      >
        <ArrowUp class="h-4 w-4" />
      </button>
      <button
        v-else
        class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-destructive px-3 text-xs font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors"
        @click="$emit('cancel')"
      >
        <Square class="h-3.5 w-3.5" />
        Stop
      </button>
    </div>
  </div>
</template>
