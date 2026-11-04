export function useFetchSessions(options: SearchSessionsOptions) {
  return useFetch<SearchSessionsResponse>('/api/sessions', {
    query: options,
  })
}

export function useFetchSession({sessionId}: { sessionId: string }) {
  return useFetch<GetSessionResponse>(
    () => `/api/sessions/${encodeURIComponent(toValue(sessionId))}`,
  )
}

export function useFetchMessages(props: FetchMessagesOptions) {
  return $fetch<FetchMessagesResponse>(
    `/api/sessions/${encodeURIComponent(props.sessionId)}/messages`,
  )
}

export async function useSendChatMessage(options: ChatOptions): Promise<void> {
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

export function useNewSession(props: CreateSessionOptions) {
  return useFetch<CreateSessionResponse>('/api/sessions', {
    method: 'POST',
    body: props,
  })
}
