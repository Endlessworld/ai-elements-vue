# agent-ui — Local ACP Agent Conversation Interface

## 1. Project Overview

**agent-ui** is a Vue 3 + TypeScript local web application that provides a complete conversational interface for interacting with AI agents via the **Agent Communication Protocol (ACP)**. It implements the ACP client role, connecting to ACP-compatible agent backends (e.g., a Kotlin-based agent using the ACP Ktor server) over WebSocket.

The project lives inside the `ai-elements-vue` monorepo at `packages/agent-ui/` and reuses patterns from `@repo/shadcn-vue` (UI components), `@repo/elements` (AI chat components), and `@repo/examples` (example patterns).

---

## 2. Functional Requirements

### FR1: Agent Connection Management

| ID | Requirement | Priority |
|----|-------------|----------|
| FR1.1 | User can configure agent connection URL (WebSocket endpoint, e.g. `ws://localhost:8080/acp`) | P0 |
| FR1.2 | User can save/select multiple agent configurations (name + URL) | P1 |
| FR1.3 | User can connect/disconnect to an agent | P0 |
| FR1.4 | UI shows connection status (connecting, connected, disconnected, error) | P0 |
| FR1.5 | On connect, perform ACP `initialize` handshake and display agent capabilities | P1 |
| FR1.6 | Auto-reconnect with exponential backoff on connection loss | P2 |

### FR2: Session Management

| ID | Requirement | Priority |
|----|-------------|----------|
| FR2.1 | On successful connection, create a new ACP session via `session/new` | P0 |
| FR2.2 | Display current session ID and allow viewing session metadata | P1 |
| FR2.3 | Support multiple concurrent sessions (tab-based or list-based switching) | P2 |
| FR2.4 | Support session close via `session/close` | P1 |
| FR2.5 | Support session mode switching via `session/set_mode` if agent advertises modes | P2 |
| FR2.6 | Display available session config options and allow toggling | P3 |

### FR3: Conversation / Chat Interface

| ID | Requirement | Priority |
|----|-------------|----------|
| FR3.1 | User can type and send text prompts to the agent via `session/prompt` | P0 |
| FR3.2 | Agent streaming responses are rendered in real-time (text chunks, reasoning chunks) | P0 |
| FR3.3 | Tool calls (read, edit, search, execute, think, etc.) are displayed with status indicators | P0 |
| FR3.4 | Execution plan updates are rendered visually | P1 |
| FR3.5 | Agent thought/reasoning traces are collapsible (expand to view) | P1 |
| FR3.6 | Agent confirmation/permission requests are displayed with accept/reject UI | P1 |
| FR3.7 | Conversation history is scrollable with auto-scroll to bottom on new content | P0 |
| FR3.8 | User can cancel an in-progress prompt via `session/cancel` | P0 |
| FR3.9 | Messages show usage/cost information if provided by agent | P2 |
| FR3.10 | Support markdown rendering in agent text responses | P1 |

### FR4: Message Types & Rendering

| ID | Requirement | Priority |
|----|-------------|----------|
| FR4.1 | **Text content**: Render plain text and markdown-formatted text | P0 |
| FR4.2 | **Reasoning/thought**: Collapsible reasoning traces with expand/collapse toggle | P0 |
| FR4.3 | **Tool calls**: Card-based display with tool kind icon, title, status badge, and content preview | P0 |
| FR4.4 | **Tool call diffs**: Side-by-side or inline diff view for edit/delete tool calls | P1 |
| FR4.5 | **Plan**: Visual plan display with step status indicators (pending, in_progress, completed) | P1 |
| FR4.6 | **Images**: Display base64 image content blocks inline | P2 |
| FR4.7 | **Resources**: Render resource link and embedded resource content | P2 |

### FR5: User Interface & Experience

| ID | Requirement | Priority |
|----|-------------|----------|
| FR5.1 | Light and dark theme support (follow system preference, manual toggle) | P0 |
| FR5.2 | Responsive layout (desktop primary, mobile usable) | P1 |
| FR5.3 | Keyboard shortcuts (Ctrl+Enter to send, Escape to cancel) | P1 |
| FR5.4 | Copy message text to clipboard | P1 |
| FR5.5 | Loading/shimmer states during connection and prompt processing | P1 |
| FR5.6 | Toast notifications for errors (connection failures, auth errors) | P1 |
| FR5.7 | Sidebar panel with agent info, session info, and settings | P2 |

### FR6: ACP Protocol Integration

| ID | Requirement | Priority |
|----|-------------|----------|
| FR6.1 | Full ACP `initialize` handshake with capability negotiation | P0 |
| FR6.2 | ACP `session/new` — create sessions | P0 |
| FR6.3 | ACP `session/prompt` — send prompts and receive streaming updates | P0 |
| FR6.4 | ACP `session/cancel` — cancel ongoing prompts | P0 |
| FR6.5 | Handle `session/update` notifications (all update types) | P0 |
| FR6.6 | Handle `session/request_permission` — display permission dialogs | P1 |
| FR6.7 | ACP `session/close` — close sessions | P1 |
| FR6.8 | ACP `session/set_mode` — switch session modes | P2 |
| FR6.9 | ACP `session/set_config_option` — toggle config options | P3 |
| FR6.10 | ACP `session/load` / `session/list` — session persistence UI | P3 |

---

## 3. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR1 | **Performance**: Streaming response rendering must not block the UI thread (use async rendering) |
| NFR2 | **Memory**: Conversation history should be limited or virtual-scrolled for long sessions |
| NFR3 | **Error resilience**: Connection failures should not lose current conversation |
| NFR4 | **Accessibility**: ARIA labels, keyboard navigation, focus management |
| NFR5 | **Extensibility**: New session update types should be easy to add (discriminated union pattern) |

---

## 4. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Framework** | Vue 3.5+ (Composition API, `<script setup>`) | Matches monorepo standard |
| **Language** | TypeScript 5.9+ | Strict mode, same as monorepo |
| **Build tool** | Vite 6+ | Standard for monorepo packages |
| **Package manager** | pnpm 10+ | Monorepo standard |
| **CSS** | Tailwind CSS v4 | Matches shadcn-vue/elements patterns |
| **UI Base** | `@repo/shadcn-vue` (workspace) | Button, Dialog, Sheet, Input, Badge, etc. |
| **AI Components** | `@repo/elements` (workspace) | Message, MessageContent, Tool, Plan, Reasoning, etc. |
| **Icons** | `lucide-vue-next` | Matches monorepo catalog |
| **ACP SDK** | `@agentclientprotocol/sdk` (npm) | Client-side ACP protocol implementation |
| **Markdown** | `vue-stream-markdown` (existing dep) | Streaming markdown rendering |
| **State Mgmt** | Vue `provide/inject` + reactive refs | Matches elements' context pattern |
| **Notifications** | `vue-sonner` | Existing monorepo dependency |

---

## 5. Project Structure

```
packages/agent-ui/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.css                    # Global styles with Tailwind v4
├── index.html
├── src/
│   ├── main.ts                     # App bootstrap
│   ├── App.vue                     # Root layout (sidebar + chat)
│   │
│   ├── composables/
│   │   ├── useAcpConnection.ts     # ACP WebSocket connection lifecycle
│   │   ├── useAcpSession.ts        # Session creation, prompt, cancel
│   │   ├── useConversation.ts      # Message list management, streaming
│   │   ├── useStreamRenderer.ts    # Chunk accumulation and reactive rendering
│   │   └── useTheme.ts             # Light/dark theme toggling
│   │
│   ├── stores/
│   │   └── conversation.ts         # Reactive conversation state
│   │
│   ├── types/
│   │   ├── acp.ts                  # Extended ACP types / UI-specific types
│   │   ├── message.ts              # Internal message representation
│   │   └── agent-config.ts         # Agent connection configuration
│   │
│   ├── utils/
│   │   ├── cn.ts                   # cn() utility (import from @repo/shadcn-vue)
│   │   ├── acp-transport.ts        # WebSocket transport factory for ACP SDK
│   │   └── message-transform.ts    # ACP session updates -> internal messages
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppSidebar.vue      # Agent list, settings, connection status
│   │   │   ├── MainHeader.vue      # Session info, model/mode selector
│   │   │   └── MainShell.vue       # Outer layout shell
│   │   │
│   │   ├── chat/
│   │   │   ├── ChatView.vue        # Main conversation view (message list + input)
│   │   │   ├── MessageList.vue     # Scrollable message list with auto-scroll
│   │   │   ├── MessageBubble.vue   # Single message bubble (user or agent)
│   │   │   ├── UserMessage.vue     # User message display
│   │   │   ├── AgentMessage.vue    # Agent message with reasoning + content + tools
│   │   │   ├── PromptInput.vue     # Text input area with send/cancel buttons
│   │   │   └── EmptyState.vue      # Shown when no conversation exists
│   │   │
│   │   ├── agent/
│   │   │   ├── AgentInfo.vue       # Connected agent metadata display
│   │   │   ├── AgentCapabilities.vue  # Capabilities badge list
│   │   │   ├── ConnectionStatus.vue   # Connected/disconnected/connecting indicator
│   │   │   └── AgentConfigForm.vue    # Add/edit agent connection form
│   │   │
│   │   ├── session/
│   │   │   ├── SessionInfo.vue     # Session ID, mode, model info
│   │   │   ├── SessionModeSelect.vue  # Mode dropdown (if agent supports modes)
│   │   │   └── SessionConfigPanel.vue # Config option toggles
│   │   │
│   │   ├── acp/
│   │   │   ├── ToolCallCard.vue    # Tool call with status, diff preview
│   │   │   ├── PlanStep.vue        # Individual plan step with status
│   │   │   ├── PlanView.vue        # Full plan display
│   │   │   ├── ReasoningBlock.vue  # Collapsible reasoning/thought trace
│   │   │   └── PermissionDialog.vue # Agent permission request dialog
│   │   │
│   │   └── settings/
│   │       ├── ThemeToggle.vue     # Light/dark/system toggle
│   │       └── SettingsPanel.vue   # Full settings panel
│   │
│   └── router/
│       └── index.ts                # (optional) Vue Router if needed
│
└── public/
    └── favicon.svg
```

---

## 6. Component Patterns Conventions

**All components follow these conventions** (from `@repo/shadcn-vue` and `@repo/elements`):

1. `<script setup lang="ts">` with named exports via `index.ts` barrel files
2. TypeScript interfaces for all props, `withDefaults()` for optional props
3. `defineEmits<{ (e: 'name', payload: Type): void }>()` for events
4. Tailwind CSS utility classes via `cn()` — no `<style>` blocks
5. `class?: HTMLAttributes['class']` prop on every component for consumer override
6. `v-bind="$attrs"` for attribute forwarding
7. `data-slot="component-name"` attribute on root elements (for CSS targeting)
8. `provide/inject` via `/context.ts` for cross-component state sharing in complex groups
9. Each component group gets its own directory with `index.ts` barrel file
10. CVA (class-variance-authority) only for wide variants; inline Tailwind otherwise
