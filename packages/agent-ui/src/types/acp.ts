import type {
  ClientSideConnection,
  InitializeResponse,
  StopReason,
  SessionUpdate,
} from '@agentclientprotocol/sdk'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface SessionInfo {
  sessionId: string
  createdAt: number
  modes?: SessionMode[]
  currentMode?: string
}

export interface SessionMode {
  id: string
  name: string
  description?: string
}

export interface AcpConnectionState {
  connection: ClientSideConnection | null
  status: ConnectionStatus
  agentInfo: InitializeResponse | null
  error: string | null
}
