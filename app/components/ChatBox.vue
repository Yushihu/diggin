<template>
  <div class="chat-box">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item to="/chat">Sessions</el-breadcrumb-item>
      <el-breadcrumb-item>{{ session?.title ?? 'New Session' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <MessageArea :history="history" />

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
      :disabled="!session || loadingHistory || isSending"
      @submit="sendMessage"
    />
    <el-text v-if="isSending" type="info">Waiting for a response...</el-text>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  session?: Session
}>()

const history = ref<Message[]>([])
const draft = ref('')
const providerId = ref('')
const loadingHistory = ref(false)
const isSending = ref(false)
const errorMessage = ref('')

watch(
  () => props.session?.id,
  async (sessionId) => {
    history.value = []
    errorMessage.value = ''
    if (!sessionId) return

    loadingHistory.value = true
    try {
      const result = await useFetchMessages({ sessionId })
      if (props.session?.id === sessionId) {
        history.value = result.messages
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
  const sessionId = props.session?.id
  if (!sessionId || !providerId.value || isSending.value) return

  errorMessage.value = ''
  isSending.value = true
  try {
    await useSendChatMessage({
      message,
      sessionId,
      providerId: providerId.value,
    })
    const result = await useFetchMessages({ sessionId })
    if (props.session?.id === sessionId) {
      history.value = result.messages
      draft.value = ''
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isSending.value = false
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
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
