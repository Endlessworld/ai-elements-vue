# agent-ui — Project Plan

## 1. Architecture Overview

```
┌────────────────────────────────────────────────────────────────┐
│                    agent-ui (Vue 3 + Vite)                      │
│                                                                │
│  ┌──────────┐  ┌──────────────────────────────────────────┐   │
│  │ Sidebar  │  │             Main Chat Area                │   │
│  │          │  │  ┌────────────────────────────────────┐   │   │
│  │ • Agent  │  │  │         MessageList                │   │   │
│  │   List   │  │  │  ┌────┐ ┌────────────────────────┐ │   │   │
│  │ • Agent  │  │  │  │User│ │ Text content           │ │   │   │
│  │   Config │  │  │  └────┘ └────────────────────────┘ │   │   │
│  │ • Theme  │  │  │  ┌────┐ ┌────────────────────────┐ │   │   │
│  │          │  │  │  │Agnt│ │ Reasoning (collapsed)  │ │   │   │
│  │          │  │  │  │    │ │ ┌────────────────────┐ │ │   │   │
│  │          │  │  │  │    │ │ │ Text (streaming)   │ │ │   │   │
│  │          │  │  │  │    │ │ └────────────────────┘ │ │   │   │
│  │          │  │  │  │    │ │ ┌────┐ ┌────┐ ┌────┐  │ │   │   │
│  │          │  │  │  │    │ │ │Tool│ │Tool│ │Tool│  │ │   │   │
│  │          │  │  │  │    │ │ └────┘ └────┘ └────┘  │ │   │   │
│  │          │  │  │  └────┘ └────────────────────────┘ │   │   │
│  │          │  │  └────────────────────────────────────┘   │   │
│  │          │  │  ┌────────────────────────────────────┐   │   │
│  │          │  │  │         PromptInput                 │   │   │
│  │          │  │  │  ┌──────────────────────┐ ┌────┐  │   │   │
│  │          │  │  │  │ Textarea             │ │Send│  │   │   │
│  │          │  │  │  └──────────────────────┘ └────┘  │   │   │
│  │          │  │  └────────────────────────────────────┘   │   │
│  └──────────┘  └──────────────────────────────────────────┘   │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐   │
│  │           Composable / State Layer                      │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌────────────────┐  │   │
│  │  │useAcpConnect │ │useAcpSession │ │useConversation │  │   │
│  │  └──────┬───────┘ └──────┬───────┘ └───────┬────────┘  │   │
│  └─────────┼─────────────────┼─────────────────┼───────────┘   │
│            │                 │                 │                │
└────────────┼─────────────────┼─────────────────┼────────────────┘
             │                 │                 │
             ▼                 ▼                 ▼
┌────────────────────────────────────────────────────────────────┐
│                    ACP WebSocket Transport                      │
│  @agentclientprotocol/sdk — ClientSideConnection               │
│  JSON-RPC 2.0 over WebSocket (NDJSON)                          │
└────────────────────────────────────────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────────────────────────┐
│              ACP Agent Backend (Kotlin/Ktor Server)             │
│              e.g., ws://localhost:8080/acp                      │
└────────────────────────────────────────────────────────────────┘
```

## 2. Data Flow — Prompt Turn Lifecycle

```
User types prompt → PromptInput emits "submit"
       │
       ▼
useConversation.addMessage({ role: "user", content: [...] })
       │
       ▼
useAcpSession.sendPrompt(sessionId, prompt)
       │
       ▼
ClientSideConnection.prompt({ sessionId, prompt })
       │
       ▼
WebSocket → JSON-RPC request {"method":"session/prompt", ...}
       │
       ▼
Agent begins processing, sends streaming notifications:
       │
       ▼
WebSocket receives → Connection dispatches to handler
       │
       ├── session/update (agent_message_chunk)
       │     └── useStreamRenderer accumulates text → reactive ref
       │           └── AgentMessage renders streaming text
       │
       ├── session/update (agent_thought_chunk)
       │     └── ReasoningBlock accumulates → collapsible display
       │
       ├── session/update (tool_call)
       │     └── Conversation adds ToolCall card → ToolCallCard renders
       │
       ├── session/update (tool_call_update)
       │     └── ToolCallCard status updates (pending→in_progress→completed)
       │
       ├── session/update (plan)
       │     └── PlanView renders plan steps with status indicators
       │
       └── PromptResponse (final response with stopReason)
             └── useConversation marks turn complete
                   └── PromptInput re-enabled
```

## 3. ACP Protocol Integration — Detailed Map

### 3.1 Connection Initialization

```
Client                              Agent
  │                                    │
  │  WebSocket connect                 │
  │───────────────────────────────────►│
  │                                    │
  │  initialize()                      │
  │  {"method":"initialize",           │
  │   "params":{                       │
  │     "protocolVersion":1,           │
  │     "clientCapabilities":{...},    │
  │     "clientInfo":{                 │
  │       "name":"agent-ui",           │
  │       "version":"1.0.0"            │
  │     }                              │
  │   }}                               │
  │───────────────────────────────────►│
  │                                    │
  │  ◄────────────────────────────────│
  │  InitializeResponse {              │
  │    protocolVersion: 1,             │
  │    agentCapabilities: {...},       │
  │    authMethods: [...]              │
  │  }                                 │
```

### 3.2 Session & Prompt Flow

```
Client                              Agent
  │                                    │
  │  session/new()                     │
  │  {"method":"session/new",          │
  │   "params":{"cwd":"...",           │
  │             "mcpServers":[]}}      │
  │───────────────────────────────────►│
  │  ◄────────────────────────────────│
  │  { sessionId: "sess-xxx" }         │
  │                                    │
  │  session/prompt()                  │
  │  {"method":"session/prompt",       │
  │   "params":{                       │
  │     "sessionId":"sess-xxx",        │
  │     "prompt":[                     │
  │       {"type":"text",              │
  │        "text":"Hello!"}            │
  │     ]                              │
  │   }}                               │
  │───────────────────────────────────►│
  │                                    │
  │  ◄── session/update (notifications)│
  │  ◄── session/update (agent_message)│
  │  ◄── session/update (tool_call)    │
  │  ◄── session/update (plan)         │
  │  ◄── session/update (thought)      │
  │                                    │
  │  ◄────────────────────────────────│
  │  { stopReason: "end_turn" }        │
  │                                    │
  │  session/cancel() [optional]       │
  │  {"method":"session/cancel",       │
  │   "params":{                       │
  │     "sessionId":"sess-xxx"         │
  │   }}  (notification, no response)  │
  │───────────────────────────────────►│
```

### 3.3 Client Capabilities to Advertise

```json
{
  "protocolVersion": 1,
  "clientCapabilities": {
    "fs": {
      "readTextFile": false,
      "writeTextFile": false
    },
    "terminal": false
  },
  "clientInfo": {
    "name": "agent-ui",
    "version": "1.0.0"
  }
}
```

> Note: `fs` and `terminal` are false because agent-ui is a standalone chat UI, not an IDE. If local file/terminal access is desired later, these can be enabled.

## 4. Internal Message Model

```typescript
// Internal representation combining user messages + ACP session updates
interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: ContentBlock[]        // Text, reasoning, tool calls, plans, etc.
  timestamp: number
  status: 'streaming' | 'complete' | 'cancelled' | 'error'
  metadata?: {
    stopReason?: StopReason
    usage?: UsageInfo
    sessionId?: string
  }
}

// Union of all content types we can render
type ContentBlock =
  | TextBlock
  | ReasoningBlock
  | ToolCallBlock
  | ToolCallUpdateBlock
  | PlanBlock
  | ImageBlock

interface TextBlock {
  type: 'text'
  text: string
  isStreaming: boolean           // true while chunks are still arriving
}

interface ReasoningBlock {
  type: 'reasoning'
  signature?: string
  text: string                   // accumulated reasoning content
  isStreaming: boolean
}

interface ToolCallBlock {
  type: 'tool_call'
  toolCallId: string
  title: string
  kind: ToolKind                  // READ, EDIT, SEARCH, EXECUTE, THINK, etc.
  status: ToolCallStatus          // pending, in_progress, completed, failed
  content?: ToolCallContent
}

interface PlanBlock {
  type: 'plan'
  entries: PlanEntry[]
}

interface ToolCallContent {
  type: 'content' | 'diff' | 'terminal'
  data: string                   // text content or unified diff
}
```

## 5. Composable Architecture

### 5.1 `useAcpConnection.ts`

```typescript
// Manages WebSocket connection lifecycle and ACP initialize handshake
function useAcpConnection() {
  // State
  const connection = ref<ClientSideConnection | null>(null)
  const status = ref<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected')
  const agentInfo = ref<AgentInfo | null>(null)
  const client = ref<Client | null>(null)  // Our Client implementation
  const error = ref<string | null>(null)

  // Methods
  async function connect(url: string, agentConfig: AgentConfig): Promise<void>
  async function disconnect(): Promise<void>

  // Events (via onMounted/onUnmounted)
  // - Handles connection closure
  // - Handles reconnection

  return { connection, status, agentInfo, error, connect, disconnect }
}
```

### 5.2 `useAcpSession.ts`

```typescript
// Manages ACP session lifecycle
function useAcpSession(connection: Ref<ClientSideConnection | null>) {
  const currentSession = ref<SessionInfo | null>(null)
  const availableModes = ref<SessionMode[]>([])
  const currentMode = ref<string | null>(null)

  async function createSession(cwd?: string): Promise<string>
  async function closeSession(): Promise<void>
  async function sendPrompt(text: string): Promise<void>
  async function cancelPrompt(): Promise<void>
  async function setMode(modeId: string): Promise<void>

  return { currentSession, availableModes, currentMode,
           createSession, closeSession, sendPrompt, cancelPrompt, setMode }
}
```

### 5.3 `useConversation.ts`

```typescript
// Manages the conversation message list and streaming content accumulation
function useConversation() {
  const messages = ref<ChatMessage[]>([])
  const isProcessing = ref(false)
  const currentMessageId = ref<string | null>(null)

  function addMessage(msg: ChatMessage): void
  function appendToCurrentMessage(block: ContentBlock): void
  function updateToolCall(toolCallId: string, update: Partial<ToolCallBlock>): void
  function finalizeCurrentMessage(stopReason?: StopReason): void
  function cancelCurrentMessage(): void
  function clearConversation(): void

  // Streaming: accumulates agent_message_chunk into current TextBlock
  // Handles concurrent updates (text + reasoning + tool calls arriving mixed)

  return { messages, isProcessing, currentMessageId,
           addMessage, appendToCurrentMessage, updateToolCall,
           finalizeCurrentMessage, cancelCurrentMessage, clearConversation }
}
```

### 5.4 `useStreamRenderer.ts`

```typescript
// Reactive text accumulation for streaming content
function useStreamRenderer() {
  const accumulatedText = ref('')

  function append(chunk: string): void
  function reset(): void

  return { accumulatedText, append, reset }
}
```

## 6. Component Tree & Responsibilities

```
App.vue
├── AppSidebar.vue
│   ├── ConnectionStatus.vue          -- Green/red dot + "Connected to AgentX"
│   ├── AgentList.vue                 -- List of saved agent configs
│   │   └── AgentListItem.vue         -- Agent name, URL, connect button
│   ├── AgentConfigForm.vue           -- Add/edit agent URL + name (in Sheet)
│   ├── ThemeToggle.vue               -- Light/dark/system toggle
│   └── SettingsPanel.vue             -- App settings (in Sheet)
│
├── MainShell.vue
│   ├── MainHeader.vue
│   │   ├── AgentInfo.vue             -- Agent name, version, capabilities
│   │   ├── SessionInfo.vue           -- Session ID badge
│   │   ├── SessionModeSelect.vue     -- Mode dropdown (conditional)
│   │   └── DisconnectButton.vue
│   │
│   └── ChatView.vue
│       ├── MessageList.vue           -- Virtual-scrollable (or simple scroll)
│       │   └── MessageBubble.vue
│       │       ├── UserMessage.vue   -- Simple text bubble, right-aligned
│       │       └── AgentMessage.vue  -- Multi-block agent response
│       │           ├── ReasoningBlock.vue     -- Collapsible thought trace
│       │           ├── MessageContent.vue     -- Streaming markdown text
│       │           ├── PlanView.vue
│       │           │   └── PlanStep.vue       -- Single step in plan
│       │           ├── ToolCallCard.vue       -- Tool invocation + status
│       │           │   └── DiffView.vue       -- Optional diff display
│       │           └── UsageBadge.vue         -- Token usage (optional)
│       │
│       ├── EmptyState.vue            -- Welcome message / "Connect to start"
│       │
│       └── PromptInput.vue
│           ├── Textarea.vue           -- Auto-resizing textarea
│           ├── SendButton.vue         -- Send / Cancel button
│           └── KeyboardShortcutHint.vue -- Ctrl+Enter hint
│
└── PermissionDialog.vue              -- Global modal for agent permission requests
```

## 7. Implementation Phases

### Phase 1: Project Scaffold & Core Connection (3-4 days)

| Step | Task | Deliverable |
|------|------|-------------|
| 1.1 | Initialize Vite + Vue 3 + TypeScript project in `packages/agent-ui/` | Working `pnpm dev` |
| 1.2 | Configure Tailwind CSS v4, import shadcn-vue theme tokens | Theme integration |
| 1.3 | Create `App.vue` shell layout (sidebar + main area) | Layout renders |
| 1.4 | Install `@agentclientprotocol/sdk`, configure as pnpm dependency | SDK available |
| 1.5 | Implement `useAcpConnection.ts` composable with WebSocket transport | Connection lifecycle |
| 1.6 | Build `ConnectionStatus.vue` + `AgentConfigForm.vue` | Connect/disconnect UI |
| 1.7 | Perform ACP `initialize` handshake on connect, display agent info | Capability display |

### Phase 2: Session & Prompt (3-4 days)

| Step | Task | Deliverable |
|------|------|-------------|
| 2.1 | Implement `useAcpSession.ts` — session create/close | Session lifecycle |
| 2.2 | Implement `useConversation.ts` — message list management | Message state |
| 2.3 | Build `PromptInput.vue` with send button | Text input works |
| 2.4 | Implement ACP `session/prompt` send + `session/cancel` | Prompt roundtrip |
| 2.5 | Handle `session/update` notifications — `agent_message_chunk` | Streaming text |

### Phase 3: Message Rendering (4-5 days)

| Step | Task | Deliverable |
|------|------|-------------|
| 3.1 | Build `MessageBubble.vue` + `UserMessage.vue` | User messages render |
| 3.2 | Build `AgentMessage.vue` + `MessageContent.vue` with markdown | Agent text renders |
| 3.3 | Build `ReasoningBlock.vue` — collapsible reasoning traces | Thought display |
| 3.4 | Build `ToolCallCard.vue` with status indicators | Tool call display |
| 3.5 | Handle `tool_call_update` — live status transitions | Tool status updates |
| 3.6 | Build `PlanView.vue` + `PlanStep.vue` | Plan display |
| 3.7 | Handle `session/request_permission` → `PermissionDialog.vue` | Permission flow |
| 3.8 | Auto-scroll on new content + `vue-stick-to-bottom` | Scroll behavior |

### Phase 4: Polish & Advanced Features (3-4 days)

| Step | Task | Deliverable |
|------|------|-------------|
| 4.1 | Dark/light theme toggle (`useTheme.ts`) | Theme switching |
| 4.2 | Keyboard shortcuts (Ctrl+Enter, Escape) | Keyboard navigation |
| 4.3 | Copy message to clipboard | Copy action |
| 4.4 | Empty state / welcome screen | First-load UX |
| 4.5 | Toast notifications for errors (`vue-sonner`) | Error UX |
| 4.6 | Loading/shimmer states during connection and prompt | Loading UX |
| 4.7 | Multiple agent config persistence (localStorage) | Config management |

### Phase 5: Advanced ACP Features (optional, 3-4 days)

| Step | Task | Deliverable |
|------|------|-------------|
| 5.1 | Session mode switching (`session/set_mode`) | Mode selector |
| 5.2 | Session config options (`session/set_config_option`) | Config panel |
| 5.3 | Session load/list — session history sidebar | Session history |
| 5.4 | Concurrent session tabs | Multi-session |
| 5.5 | Image content block rendering | Image display |

## 8. Dependency Graph

```
agent-ui
├── @repo/shadcn-vue (workspace:*)
│   └── components/ui/
│       ├── button
│       ├── input
│       ├── badge
│       ├── sheet
│       ├── dialog
│       ├── separator
│       ├── scroll-area
│       ├── avatar
│       ├── dropdown-menu
│       └── tooltip
├── @repo/elements (workspace:*)
│   └── src/
│       ├── message/       (can adapt Message, MessageContent)
│       ├── reasoning/     (already has ReasoningBlock)
│       ├── tool/          (already has ToolCallCard-like)
│       ├── plan/          (already has Plan, PlanStep)
│       └── shimmer/       (loading states)
├── @agentclientprotocol/sdk (npm: ^0.22.1)
│   ├── ClientSideConnection
│   ├── Agent (interface for implementing client handler)
│   ├── ndJsonStream (for WebSocket transport conversion)
│   ├── schema types (all request/response types)
│   └── RequestError (error handling)
├── vue (catalog)
├── lucide-vue-next (catalog)
├── vue-sonner (catalog)
├── tailwindcss (catalog)
├── typescript (catalog)
└── zod (catalog)
```

## 9. ACP WebSocket Transport Implementation

The `@agentclientprotocol/sdk` provides `ndJsonStream()` for stdio-based transport using Web Streams API. For WebSocket transport, we need a custom adapter:

```typescript
// src/utils/acp-transport.ts
import type { Stream } from '@agentclientprotocol/sdk'

export function createWebSocketTransport(url: string): { stream: Stream; close: () => void } {
  const ws = new WebSocket(url)
  // WebSocket -> ReadableStream<AnyMessage>
  // WritableStream<AnyMessage> -> WebSocket
  // Handle NDJSON framing over WebSocket text frames
  return { stream, close: () => ws.close() }
}
```

The ACP SDK operates on `ReadableStream<AnyMessage>` / `WritableStream<AnyMessage>` which are Web Streams API compatible, so we can bridge WebSocket events to streams.

## 10. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| ACP SDK uses ESM-only (`"type": "module"`) | Import resolution issues | Vite handles ESM natively; no issues expected |
| WebSocket transport not directly supported by SDK | Need to build adapter | `ndJsonStream` reference for stdio; build `wsToStream` bridge using Web Streams API |
| Streaming performance with large messages | UI jank | Use `requestAnimationFrame` batching for text accumulation |
| ACP protocol evolves (schema changes) | Type mismatches | Pin SDK version; peer dependency on zod handles validation |
| Agent sends unknown session update types | Rendering gaps | Implement catch-all "unknown update" display with raw JSON |
