<template>
  <div class="chat-box">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item
        v-for="source in sources"
        :key="source.sessionId"
        :to="sessionUrl(source.sessionId)"
      >
        {{ createTitle(source.content) }}
      </el-breadcrumb-item>
      <el-breadcrumb-item :key="session.id">{{ session.title }}</el-breadcrumb-item>
    </el-breadcrumb>

    <MessageArea
      :messages="messages"
      :status="status"
      @send-to-chat="addQuotation"
      @discuss="handlerDiscuss"
    />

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
      v-model="options"
      :disabled="loadingHistory || isSending"
      @submit="handleSubmit"
    />
    <el-text v-if="isSending" type="info">
      {{ status === 'streaming' ? 'Generating response...' : 'Waiting for a response...' }}
    </el-text>
  </div>
</template>

<script setup lang="ts">
import { useChat } from '@ai-sdk/vue'
import { DefaultChatTransport, type ModelMessage } from 'ai'

const props = defineProps<{
  session: Session
  initialOptions?: ChatOptions | null
}>()
const { toSession } = useSessionNavigation()
const sources = props.session.sources


const options = ref<ChatOptions>({
  message: props.initialOptions?.message ?? '',
  providerId: props.initialOptions?.providerId ?? '',
  quotations: [...(props.initialOptions?.quotations ?? [])],
})
const loadingHistory = ref(false)
const isSending = ref(Boolean(props.initialOptions))
const errorMessage = ref('')

const {
  messages,
  sendMessage: sendChatMessage,
  status,
  error,
  clearError,
} = useChat<ChatUIMessage>(() => {
  const sessionId = props.session.id
  return {
    id: sessionId,
    generateId,
    transport: new DefaultChatTransport({
      api: `/api/sessions/${encodeURIComponent(sessionId)}/messages`,
      prepareSendMessagesRequest: ({ body }) => ({ body: { ...body } }),
    }),
    onError: (chatError) => {
      errorMessage.value = getErrorMessage(chatError)
    },
  }
})

onMounted(initializeChat)

async function initializeChat() {
  if (props.initialOptions) {
    await sendMessage(props.initialOptions)
    return
  }

  loadingHistory.value = true
  try {
    const result = await fetchMessages({ sessionId: props.session.id })
    messages.value = result.messages.map(toUIMessage)
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    loadingHistory.value = false
  }
}

async function handleSubmit() {
  const message = options.value.message.trim()
  if (!message || !options.value.providerId || isSending.value) return
  await sendMessage({ ...options.value, message })
}

function addQuotation(quotation: string) {
  const text = quotation.trim()
  if (!text) return
  options.value.quotations = [...(options.value.quotations ?? []), text]
}

async function sendMessage(chatOptions: ChatOptions) {
  errorMessage.value = ''
  clearError()
  isSending.value = true
  const messageId = generateId()
  try {
    await sendChatMessage(
      {
        id: messageId,
        parts: [{ type: 'text', text: chatOptions.message }],
        metadata: { quotations: chatOptions.quotations ?? [] },
      },
      {
        body: { ...chatOptions, messageId },
      },
    )
    if (status.value === 'error') {
      options.value.message = chatOptions.message
      errorMessage.value = error.value?.message ?? 'Chat request failed.'
    } else {
      options.value.message = ''
      options.value.quotations = []
    }
  } catch (error) {
    options.value.message = chatOptions.message
    errorMessage.value = getErrorMessage(error)
  } finally {
    isSending.value = false
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

function toUIMessage(message: Message): ChatUIMessage {
  return {
    id: message.id,
    role: message.role,
    metadata: {
      quotations: message.quotations ?? [],
      subSessions: message.subSessions ?? [],
    },
    parts: [{ type: 'text', text: message.content }],
  }
}

function toModelMessage(message: ChatUIMessage): ModelMessage {
  const quotations = message.metadata?.quotations ?? []
  const quotationsPart = quotations.length
    ? `\n\nQuotations:\n${quotations.map((quotation) => `- ${quotation}`).join('\n')}\n\n`
    : ''
  const content = message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('')

  return {
    role: message.role,
    content: `${quotationsPart}${content}`,
  }
}

async function handlerDiscuss({ text, selection, index }: { text: string, selection: SourceSelection | null, index: number }) {
  const srcMsg = messages.value[index]!
  const contextMessages = messages.value.slice(Math.max(0, index - 10), index).map(toModelMessage)
  const systemPrompt = `User would like to discuss about:\n"${text}"\n`
  const initialMsg = `Tell me more about\n"${text}"`
  const source: SessionMessageSource = {
    sessionId: props.session.id,
    messageId: srcMsg.id,
    content: text,
    ...(selection ? { selection } : {}),
  }
  const sources = [source, ...(props.session.sources ?? [])]
  const sub = await createSession({
    title: createTitle(initialMsg),
    contextMessages,
    sources,
    systemPrompt,
  })
  const pendingMsg = usePendingInitMessage()
  pendingMsg.value = {
    sessionId: sub.session.id,
    message: initialMsg,
    providerId: options.value.providerId,
  }
  const newMessages = [...messages.value]
  newMessages[index] = {
    ...srcMsg,
    metadata: {
      ...srcMsg.metadata,
      subSessions: [
        ...srcMsg.metadata?.subSessions ?? [],
        {
          id: sub.session.id,
          title: sub.session.title,
          ...(selection ? { selection } : {}),
        }
      ]
    }
  }
  messages.value = newMessages
  await toSession(sub.session.id)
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
