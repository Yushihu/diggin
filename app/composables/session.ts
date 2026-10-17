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

export function useSendMessage(props: SendMessageOptions) {
  return useFetch<SendMessageResponse>('/api/messages', {
    method: 'POST',
    body: props,
  })
}
