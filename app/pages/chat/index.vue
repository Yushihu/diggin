<template>
  <div class="new-chat-page">
    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      show-icon
      :closable="true"
      @close="errorMessage = ''"
    />
    <div class="new-chat-composer">
      <InputArea
        v-model="options"
        :disabled="creatingSession"
        @submit="createChatSession"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
// definePageMeta({
//   layout: 'chat',
// })

const sessions = useSessionsState()
const options = ref<ChatOptions>({
  message: '',
  providerId: '',
})
const creatingSession = ref(false)
const errorMessage = ref('')
const pendingInitialMessage = useState<PendingInitialMessage | null>(
  'pending-initial-chat-message',
  () => null,
)

async function createChatSession() {
  const message = options.value.message.trim()
  if (!message || !options.value.providerId || creatingSession.value) return

  creatingSession.value = true
  errorMessage.value = ''
  try {
    const { session } = await createSession({ title: createTitle(message) })
    sessions.value.unshift(session)
    pendingInitialMessage.value = {
      ...options.value,
      message,
      sessionId: session.id,
    }
    await navigateTo(`/chat/${encodeURIComponent(session.id)}`)
  } catch (error) {
    pendingInitialMessage.value = null
    errorMessage.value = getErrorMessage(error)
  } finally {
    creatingSession.value = false
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}
</script>

<style scoped>
.new-chat-page {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.new-chat-composer {
  margin-top: auto;
}
</style>
