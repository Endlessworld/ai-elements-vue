import type {
  SessionUpdate,
  ContentBlock as AcpContentBlock,
  StopReason,
} from '@agentclientprotocol/sdk'
import type {
  ContentBlock,
  TextBlock,
  ReasoningBlock,
  ToolCallBlock,
  PlanBlock,
  PlanEntry,
  ToolCallKind,
} from '@/types/message'

export function extractTextFromContent(block: AcpContentBlock): string | null {
  if (block.type === 'text') return (block as any).text ?? null
  return null
}

export function sessionUpdateToContentBlocks(update: SessionUpdate): ContentBlock[] {
  const kind = update.sessionUpdate

  switch (kind) {
    case 'agent_message_chunk': {
      const text = extractTextFromContent(update.content)
      if (!text) return []
      return [{
        type: 'text',
        text,
        isStreaming: true,
      } as TextBlock]
    }

    case 'agent_thought_chunk': {
      const text = extractTextFromContent(update.content)
      if (!text) return []
      return [{
        type: 'reasoning',
        text,
        isStreaming: true,
      } as ReasoningBlock]
    }

    case 'tool_call': {
      const tc = update as any
      return [{
        type: 'tool_call',
        toolCallId: tc.toolCallId ?? tc.id ?? `tc-${Date.now()}`,
        title: tc.title ?? tc.kind ?? 'Tool call',
        kind: mapToolKind(tc.kind),
        status: 'pending',
        content: tc.content ? mapToolCallContent(tc.content) : undefined,
      } as ToolCallBlock]
    }

    case 'tool_call_update': {
      const tcu = update as any
      return [{
        type: 'tool_call_update',
        toolCallId: tcu.toolCallId ?? tcu.id ?? '',
        status: mapToolCallStatus(tcu.status),
        content: tcu.content ? mapToolCallContent(tcu.content) : undefined,
      }]
    }

    case 'plan': {
      const plan = update as any
      const entries: PlanEntry[] = (plan.entries ?? []).map((e: any) => ({
        content: typeof e === 'string' ? e : (e.content ?? ''),
        status: mapPlanEntryStatus(e.status),
        priority: e.priority,
      }))
      return [{
        type: 'plan',
        entries,
      } as PlanBlock]
    }

    default:
      return []
  }
}

function mapToolKind(kind: string | undefined): ToolCallKind {
  const valid: ToolCallKind[] = ['read', 'edit', 'delete', 'move', 'search', 'execute', 'think', 'fetch', 'switch_mode', 'other']
  return kind && valid.includes(kind as ToolCallKind) ? kind as ToolCallKind : 'other'
}

function mapToolCallStatus(status: string | undefined): 'pending' | 'in_progress' | 'completed' | 'failed' {
  if (status === 'in_progress' || status === 'completed' || status === 'failed') return status
  return 'pending'
}

function mapPlanEntryStatus(status: string | undefined): 'pending' | 'in_progress' | 'completed' | 'failed' {
  if (status === 'in_progress' || status === 'completed' || status === 'failed') return status
  return 'pending'
}

function mapToolCallContent(content: any): { type: 'content' | 'diff' | 'terminal'; data: string } | undefined {
  if (!content) return undefined
  const arr = Array.isArray(content) ? content : [content]
  for (const c of arr) {
    if (c.text) return { type: 'content', data: c.text }
    if (c.diff) return { type: 'diff', data: c.diff }
    if (c.terminal) return { type: 'terminal', data: c.terminal }
  }
  return { type: 'content', data: JSON.stringify(content) }
}

export function formatStopReason(reason: StopReason | undefined): string {
  if (!reason) return ''
  const map: Record<string, string> = {
    end_turn: 'Completed',
    cancelled: 'Cancelled',
    max_tokens: 'Max tokens',
    max_turn_requests: 'Max turn requests',
    refusal: 'Refused',
  }
  return map[reason] ?? reason
}
