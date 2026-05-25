import { ref, shallowRef, type Ref } from 'vue'
import type {
  ClientSideConnection,
  InitializeResponse,
  Client,
  SessionUpdate,
  RequestPermissionRequest,
  SessionNotification,
} from '@agentclientprotocol/sdk'
import { toast } from 'vue-sonner'
import { createWebSocketTransport } from '@/utils/acp-transport'
import type { ConnectionStatus } from '@/types/acp'

export interface AcpHandlers {
  onSessionUpdate: (update: SessionUpdate, sessionId: string) => void
  onPermissionRequest: (params: RequestPermissionRequest) => void
  onDisconnected: () => void
}

export function useAcpConnection() {
  const connection = shallowRef<ClientSideConnection | null>(null) as Ref<ClientSideConnection | null>
  const status = ref<ConnectionStatus>('disconnected')
  const agentInfo = shallowRef<InitializeResponse | null>(null) as Ref<InitializeResponse | null>
  const error = ref<string | null>(null)
  const transportCleanup = ref<(() => void) | null>(null)

  let clientImpl: Client | null = null
  const handlers: AcpHandlers = {
    onSessionUpdate: () => {},
    onPermissionRequest: () => {},
    onDisconnected: () => {},
  }

  function setHandlers(h: Partial<AcpHandlers>) {
    if (h.onSessionUpdate) handlers.onSessionUpdate = h.onSessionUpdate
    if (h.onPermissionRequest) handlers.onPermissionRequest = h.onPermissionRequest
    if (h.onDisconnected) handlers.onDisconnected = h.onDisconnected
  }

  async function connect(url: string): Promise<void> {
    if (status.value === 'connecting') return

    status.value = 'connecting'
    error.value = null

    try {
      const { stream, close } = createWebSocketTransport(url)
      transportCleanup.value = close

      const { ClientSideConnection } = await import('@agentclientprotocol/sdk')

      clientImpl = createClientImplementation(handlers)
      const conn = new ClientSideConnection(() => clientImpl!, stream)

      connection.value = conn

      conn.closed.then(() => {
        status.value = 'disconnected'
        agentInfo.value = null
        connection.value = null
        handlers.onDisconnected()
      }).catch(() => {})

      const initResult = await conn.initialize({
        protocolVersion: 1,
        clientCapabilities: {
          fs: { readTextFile: true, writeTextFile: true },
          terminal: false,
        },
        clientInfo: {
          name: 'agent-ui',
          version: '0.1.0',
        },
      })

      agentInfo.value = initResult
      status.value = 'connected'
      toast.success('Connected to agent')
    }
    catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown connection error'
      error.value = message
      status.value = 'error'
      transportCleanup.value?.()
      transportCleanup.value = null
      toast.error(`Connection failed: ${message}`)
    }
  }

  async function disconnect(): Promise<void> {
    if (connection.value) {
      connection.value = null
    }
    transportCleanup.value?.()
    transportCleanup.value = null
    status.value = 'disconnected'
    agentInfo.value = null
    error.value = null
    clientImpl = null
  }

  return {
    connection,
    status,
    agentInfo,
    error,
    connect,
    disconnect,
    setHandlers,
  }
}

function createClientImplementation(handlers: AcpHandlers): Client {
  return {
    async requestPermission(params) {
      handlers.onPermissionRequest(params)
      return { outcome: { outcome: 'selected', optionId: 'allow_once' } }
    },
    async sessionUpdate(params: SessionNotification) {
      handlers.onSessionUpdate(params.update, params.sessionId)
    },
    async writeTextFile(_params) {
      return {}
    },
    async readTextFile(_params) {
      return { content: '' }
    },
  }
}
