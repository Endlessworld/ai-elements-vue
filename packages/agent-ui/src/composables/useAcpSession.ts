import { ref, type Ref, computed } from 'vue'
import type { ClientSideConnection } from '@agentclientprotocol/sdk'
import type { SessionInfo } from '@/types/acp'
import type { Conversation } from '@/composables/useConversation'

export function useAcpSession(connection: Ref<ClientSideConnection | null>, conversation: Conversation) {
  const currentSession = ref<SessionInfo | null>(null)
  const isCreating = ref(false)
  const isPrompting = ref(false)

  const sessionId = computed(() => currentSession.value?.sessionId ?? null)

  async function createSession(cwd?: string): Promise<string | null> {
    if (!connection.value) {
      throw new Error('No active connection')
    }

    isCreating.value = true
    try {
      const result = await connection.value.newSession({
        cwd: cwd ?? '',
        mcpServers: [],
      })

      const session: SessionInfo = {
        sessionId: result.sessionId,
        createdAt: Date.now(),
      }
      currentSession.value = session
      conversation.clear()
      return result.sessionId
    }
    finally {
      isCreating.value = false
    }
  }

  async function closeSession(): Promise<void> {
    if (!connection.value || !currentSession.value) return

    try {
      await connection.value.closeSession({
        sessionId: currentSession.value.sessionId,
      })
    }
    finally {
      currentSession.value = null
      conversation.clear()
    }
  }

  async function sendPrompt(text: string): Promise<void> {
    if (!connection.value || !currentSession.value) return

    conversation.addUserMessage(text)
    conversation.startAssistantTurn()
    isPrompting.value = true

    try {
      const result = await connection.value.prompt({
        sessionId: currentSession.value.sessionId as any,
        prompt: [{ type: 'text', text }],
      })
      conversation.finalizeAssistantTurn(result.stopReason)
    }
    catch {
      conversation.cancelAssistantTurn()
    }
    finally {
      isPrompting.value = false
    }
  }

  async function cancelPrompt(): Promise<void> {
    if (!connection.value || !currentSession.value) return

    await connection.value.cancel({
      sessionId: currentSession.value.sessionId as any,
    })
    conversation.cancelAssistantTurn()
    isPrompting.value = false
  }

  return {
    currentSession,
    sessionId,
    isCreating,
    isPrompting,
    createSession,
    closeSession,
    sendPrompt,
    cancelPrompt,
  }
}
