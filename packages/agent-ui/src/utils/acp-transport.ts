import type { Stream, AnyMessage } from '@agentclientprotocol/sdk'

export function createWebSocketTransport(url: string): { stream: Stream; close: () => void } {
  const ws = new WebSocket(url)

  const close = () => {
    ws.close()
  }

  const readable = new ReadableStream<AnyMessage>({
    start(controller) {
      ws.onmessage = (event: MessageEvent) => {
        try {
          const message = JSON.parse(event.data) as AnyMessage
          controller.enqueue(message)
        }
        catch {
          console.warn('[ACP] Failed to parse message:', event.data)
        }
      }
      ws.onerror = () => {
        controller.error(new Error('WebSocket error'))
      }
      ws.onclose = () => {
        controller.close()
      }
    },
    cancel() {
      ws.close()
    },
  })

  const writable = new WritableStream<AnyMessage>({
    start() {
      return new Promise<void>((resolve, reject) => {
        ws.onopen = () => resolve()
        ws.onerror = (err) => reject(err)
      })
    },
    write(message) {
      ws.send(JSON.stringify(message))
    },
    close() {
      ws.close()
    },
    abort() {
      ws.close()
    },
  })

  return { stream: { readable, writable }, close }
}
