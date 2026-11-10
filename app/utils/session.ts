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
