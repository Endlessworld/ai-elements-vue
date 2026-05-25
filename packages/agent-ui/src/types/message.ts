import type {
  ToolCallStatus,
  StopReason,
} from '@agentclientprotocol/sdk'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: ContentBlock[]
  timestamp: number
  status: 'streaming' | 'complete' | 'cancelled' | 'error'
  metadata?: {
    stopReason?: StopReason
    sessionId?: string
  }
}

export type ContentBlock =
  | TextBlock
  | ReasoningBlock
  | ToolCallBlock
  | ToolCallUpdateBlock
  | PlanBlock
  | PermissionRequestBlock

export interface TextBlock {
  type: 'text'
  text: string
  isStreaming: boolean
}

export interface ReasoningBlock {
  type: 'reasoning'
  signature?: string
  text: string
  isStreaming: boolean
}

export interface ToolCallBlock {
  type: 'tool_call'
  toolCallId: string
  title: string
  kind: ToolCallKind
  status: ToolCallStatus
  content?: ToolCallContent
}

export interface ToolCallUpdateBlock {
  type: 'tool_call_update'
  toolCallId: string
  status: ToolCallStatus
  content?: ToolCallContent
}

export interface ToolCallContent {
  type: 'content' | 'diff' | 'terminal'
  data: string
}

export type ToolCallKind =
  | 'read'
  | 'edit'
  | 'delete'
  | 'move'
  | 'search'
  | 'execute'
  | 'think'
  | 'fetch'
  | 'switch_mode'
  | 'other'

export interface PlanBlock {
  type: 'plan'
  entries: PlanEntry[]
}

export interface PlanEntry {
  content: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  priority?: 'low' | 'medium' | 'high'
}

export interface PermissionRequestBlock {
  type: 'permission_request'
  requestId: string
  toolCallId: string
  title: string
  kind: ToolCallKind
  options: PermissionOption[]
}

export interface PermissionOption {
  optionId: string
  name: string
  kind: 'allow_once' | 'allow_always' | 'reject_once' | 'reject_forever'
}
