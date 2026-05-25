export interface AgentConfig {
  id: string
  name: string
  url: string
  savedAt: number
}

export interface AgentInfo {
  name: string
  version: string
  protocolVersion: number
  capabilities: AgentCapabilities
}

export interface AgentCapabilities {
  loadSession: boolean
  promptCapabilities: {
    audio: boolean
    image: boolean
    embeddedContext: boolean
  }
  mcpCapabilities: {
    http: boolean
    sse: boolean
  }
  sessionCapabilities: {
    fork: boolean
    list: boolean
    resume: boolean
    close: boolean
    additionalDirectories: boolean
  }
  auth?: {
    logout: boolean
  }
}
