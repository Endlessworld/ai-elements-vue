import { ref, computed, type Ref } from 'vue'
import type {
  SessionUpdate,
  SessionNotification,
  StopReason,
} from '@agentclientprotocol/sdk'
import { sessionUpdateToContentBlocks } from '@/utils/message-transform'
import type {
  ChatMessage,
  ContentBlock,
  TextBlock,
  ReasoningBlock,
  ToolCallBlock,
  PlanBlock,
} from '@/types/message'

let nextId = 1
function uid(): string {
  return `msg-${Date.now()}-${nextId++}`
}

export function useConversation() {
  const messages = ref<ChatMessage[]>([])
  const isProcessing = ref(false)

  const lastMessage = computed(() => messages.value[messages.value.length - 1] ?? null)

  function addUserMessage(text: string): string {
    const msg: ChatMessage = {
      id: uid(),
      role: 'user',
      content: [{ type: 'text', text, isStreaming: false }],
      timestamp: Date.now(),
      status: 'complete',
    }
    messages.value = [...messages.value, msg]
    return msg.id
  }

  function startAssistantTurn(): string {
    const msg: ChatMessage = {
      id: uid(),
      role: 'assistant',
      content: [],
      timestamp: Date.now(),
      status: 'streaming',
    }
    messages.value = [...messages.value, msg]
    isProcessing.value = true
    return msg.id
  }

  function handleSessionUpdate(update: SessionUpdate): void {
    const blocks = sessionUpdateToContentBlocks(update)
    if (blocks.length === 0) return

    const kind = update.sessionUpdate
    const current = lastMessage.value

    if (!current || current.role !== 'assistant') return

    if (kind === 'plan') {
      const planBlock = blocks.find(b => b.type === 'plan') as PlanBlock | undefined
      if (planBlock) {
        current.content = current.content.filter(b => b.type !== 'plan')
        current.content.push(planBlock)
        messages.value = [...messages.value]
      }
      return
    }

    for (const block of blocks) {
      if (block.type === 'tool_call') {
        const tc = block as ToolCallBlock
        const existing = current.content.find(
          b => b.type === 'tool_call' && (b as ToolCallBlock).toolCallId === tc.toolCallId
        )
        if (!existing) {
          current.content = [...current.content, tc]
        }
      }
      else if (block.type === 'tool_call_update') {
        const idx = current.content.findIndex(
          b => b.type === 'tool_call' && (b as ToolCallBlock).toolCallId === (block as any).toolCallId
        )
        if (idx >= 0) {
          const existing = current.content[idx] as ToolCallBlock
          const upd = block as any
          if (upd.status) existing.status = upd.status
          if (upd.content) existing.content = upd.content
          messages.value = [...messages.value]
        }
      }
      else if (block.type === 'text') {
        const textBlock = block as TextBlock
        const lastText = current.content[current.content.length - 1]
        if (lastText?.type === 'text') {
          (lastText as TextBlock).text += textBlock.text
        }
        else {
          current.content = [...current.content, textBlock]
        }
      }
      else if (block.type === 'reasoning') {
        const rBlock = block as ReasoningBlock
        const lastR = current.content[current.content.length - 1]
        if (lastR?.type === 'reasoning') {
          (lastR as ReasoningBlock).text += rBlock.text
        }
        else {
          current.content = [...current.content, rBlock]
        }
      }
    }

    messages.value = [...messages.value]
  }

  function finalizeAssistantTurn(stopReason?: StopReason): void {
    const current = lastMessage.value
    if (!current || current.status !== 'streaming') return

    current.status = 'complete'
    current.metadata = { ...current.metadata, stopReason }

    for (const block of current.content) {
      if (block.type === 'text') (block as TextBlock).isStreaming = false
      if (block.type === 'reasoning') (block as ReasoningBlock).isStreaming = false
    }

    messages.value = [...messages.value]
    isProcessing.value = false
  }

  function cancelAssistantTurn(): void {
    const current = lastMessage.value
    if (!current || current.status !== 'streaming') return

    current.status = 'cancelled'
      current.metadata = { ...current.metadata, stopReason: 'cancelled' }

    for (const block of current.content) {
      if (block.type === 'text') (block as TextBlock).isStreaming = false
      if (block.type === 'reasoning') (block as ReasoningBlock).isStreaming = false
    }

    messages.value = [...messages.value]
    isProcessing.value = false
  }

  function clear(): void {
    messages.value = []
    isProcessing.value = false
  }

  return {
    messages,
    isProcessing,
    addUserMessage,
    startAssistantTurn,
    handleSessionUpdate,
    finalizeAssistantTurn,
    cancelAssistantTurn,
    clear,
  }
}

export type Conversation = ReturnType<typeof useConversation>
