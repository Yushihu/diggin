export function sessionUrl(sessionId: string) {
  return `/chat/${encodeURIComponent(sessionId)}`
}