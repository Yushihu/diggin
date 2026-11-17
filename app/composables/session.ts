
import type { MaybeRefOrGetter } from 'vue'

export function useFetchSessions(options: SearchSessionsOptions) {
  return useFetch<SearchSessionsResponse>('/api/sessions', {
    query: options,
  })
}

export function useFetchSession({sessionId}: { sessionId: MaybeRefOrGetter<string> }) {
  return useFetch<GetSessionResponse>(
    () => `/api/sessions/${encodeURIComponent(toValue(sessionId))}`,
  )
}

export function useSessionsState() {
  const sessions = useState<Session[]>(SESSIONS_STATE_KEY, () => [])
  return sessions
}

export function useLoadSessions() {
  const sessions = useSessionsState()
  const { data, error, pending } = useFetchSessions({
    sourceMessageId: null,
    limit: 10,
    offset: 0,
  })
  watchEffect(() => {
    if (data.value) {
      sessions.value = data.value.sessions
    }
  })
  return { sessions, pending, error }
}

export function usePendingInitMessage() {
  return useState<PendingInitialMessage | null>(
    'pending-initial-chat-message',
    () => null,
  )
}

export function useSessionNavigation(){
  const toSession = (sessionId: string) => {
    return navigateTo(`/chat/${encodeURIComponent(sessionId)}`)
  }

  const toNewSession = () => {
    return navigateTo('/chat')
  }

  return {
    toSession,
    toNewSession,
  }
}
