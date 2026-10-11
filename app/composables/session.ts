export function useFetchMessages(props: FetchMessagesOptions) {
  return useFetch<FetchMessagesResponse>('/api/messages', {
    method: 'GET',
    query: props
  })
}

