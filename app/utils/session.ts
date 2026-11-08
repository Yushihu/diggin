export function createSession(options: CreateSessionOptions) {
  return $fetch<CreateSessionResponse>('/api/sessions', {
    method: 'POST',
    body: options,
  })
}

export function fetchMessages(options: FetchMessagesOptions) {
  return $fetch<FetchMessagesResponse>(
    `/api/sessions/${encodeURIComponent(options.sessionId)}/messages`,
  )
}

export async function sendChatMessage(options: ChatOptions): Promise<void> {
  const response = await fetch(
    `/api/sessions/${encodeURIComponent(options.sessionId)}/messages`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options),
    },
  )

  if (!response.ok) {
    const details = await response.text()
    throw new Error(details || `Chat request failed (${response.status})`)
  }

  await response.text()
}
