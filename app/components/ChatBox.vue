<template>
  <div class="chat-box">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item to="/chat">Sessions</el-breadcrumb-item>
      <el-breadcrumb-item>{{ session?.title ?? 'New Session' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <MessageArea :messages="messages" />

    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      show-icon
      :closable="true"
      @close="errorMessage = ''"
    />
    <el-text v-if="loadingHistory" type="info">Loading messages...</el-text>

    <InputArea
      v-model="draft"
      v-model:provider-id="providerId"
      :disabled="loadingHistory || isSending"
      @submit="sendMessage"
    />
    <el-text v-if="isSending" type="info">
      {{ status === 'streaming' ? 'Generating response...' : 'Waiting for a response...' }}
    </el-text>
  </div>
</template>

<script setup lang="ts">
import { useChat } from '@ai-sdk/vue'
import { DefaultChatTransport, type UIMessage } from 'ai'

const props = defineProps<{
  session?: Session
}>()

const sessions = useSessionsState()
const draft = ref('')
const providerId = ref('')
const loadingHistory = ref(false)
const isSending = ref(false)
const errorMessage = ref('')
const pendingInitialMessage = useState<{
  sessionId: string
  message: string
  providerId: string
} | null>('pending-initial-chat-message', () => null)

const {
  messages,
  sendMessage: sendChatMessage,
  status,
  error,
  clearError,
} = useChat(() => {
  const sessionId = props.session?.id ?? ''
  return {
    id: props.session?.id ?? 'new-session',
    transport: new DefaultChatTransport({
      api: `/api/sessions/${encodeURIComponent(sessionId)}/messages`,
    }),
    onError: (chatError) => {
      errorMessage.value = getErrorMessage(chatError)
    },
  }
})

watch(
  () => props.session?.id,
  async (sessionId) => {
    messages.value = []
    errorMessage.value = ''
    if (!sessionId) return

    const pending = pendingInitialMessage.value
    if (pending?.sessionId === sessionId) {
      pendingInitialMessage.value = null
      providerId.value = pending.providerId
      await sendMessageToSession(
        pending.message,
        sessionId,
        pending.providerId,
      )
      return
    }

    loadingHistory.value = true
    try {
      const result = await fetchMessages({ sessionId })
      if (props.session?.id === sessionId) {
        messages.value = result.messages.map(toUIMessage)
        draft.value = ''
      }
    } catch (error) {
      if (props.session?.id === sessionId) {
        errorMessage.value = getErrorMessage(error)
      }
    } finally {
      if (props.session?.id === sessionId) {
        loadingHistory.value = false
      }
    }
  },
  { immediate: true },
)

async function sendMessage(message: string) {
  if (!providerId.value || isSending.value) return

  const sessionId = props.session?.id
  if (!sessionId) {
    errorMessage.value = ''
    isSending.value = true
    try {
      const { session } = await createSession({})
      sessions.value.unshift(session)
      pendingInitialMessage.value = {
        sessionId: session.id,
        message,
        providerId: providerId.value,
      }
      await navigateTo(`/chat/${encodeURIComponent(session.id)}`)
    } catch (error) {
      pendingInitialMessage.value = null
      errorMessage.value = getErrorMessage(error)
    } finally {
      isSending.value = false
    }
    return
  }

  await sendMessageToSession(message, sessionId, providerId.value)
}

async function sendMessageToSession(
  message: string,
  sessionId: string,
  selectedProviderId: string,
) {
  errorMessage.value = ''
  clearError()
  isSending.value = true
  try {
    await sendChatMessage(
      { text: message },
      {
        body: {
          message,
          sessionId,
          providerId: selectedProviderId,
        },
      },
    )
    if (props.session?.id === sessionId) {
      if (status.value === 'error') {
        draft.value = message
        errorMessage.value = error.value?.message ?? 'Chat request failed.'
      } else {
        draft.value = ''
      }
    }
  } catch (error) {
    if (props.session?.id === sessionId) {
      draft.value = message
      errorMessage.value = getErrorMessage(error)
    }
  } finally {
    isSending.value = false
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

function toUIMessage(message: Message): UIMessage {
  return {
    id: message.id,
    role: message.role,
    parts: [{ type: 'text', text: message.content }],
  }
}
</script>

<style scoped>
.chat-box {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  gap: 1rem;
}
</style>
