export function useFetchSessions(options: SearchSessionsOptions) {
  return useFetch<SearchSessionsResponse>('/api/sessions', {
    query: options,
  })
}

export function useFetchMessages(props: FetchMessagesOptions) {
  return useFetch<FetchMessagesResponse>('/api/messages', {
    method: 'GET',
    query: props,
  })
}

export function useNewSession(props: CreateSessionOptions) {
  return useFetch<CreateSessionResponse>('/api/sessions', {
    method: 'POST',
    body: props,
  })
}
