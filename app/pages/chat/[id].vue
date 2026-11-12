<template>
  <div class="chat-session-page">
    <el-text v-if="pending" type="info">Loading session...</el-text>
    <el-alert
      v-else-if="error"
      title="Unable to load session."
      :description="error.message"
      type="error"
      show-icon
      :closable="false"
    />
    <ChatBox
      v-else-if="data"
      :key="data.session.id"
      :session="data.session"
      :initial-options="initialOptions"
    />
  </div>
</template>

<script setup lang="ts">

definePageMeta({
  // layout: 'chat',
  keepalive: true,
})

const route = useRoute()
const sessionId = computed(() => String(route.params.id))
const { data, error, pending } = await useFetchSession({ sessionId })
const pendingInitialMessage = useState<PendingInitialMessage | null>(
  'pending-initial-chat-message',
  () => null,
)
const initialOptions = ref<ChatOptions | null>(null)

watch(
  () => data.value?.session.id,
  (id) => {
    initialOptions.value = null
    const initialMessage = pendingInitialMessage.value
    if (!id || initialMessage?.sessionId !== id) return

    initialOptions.value = {
      message: initialMessage.message,
      providerId: initialMessage.providerId,
    }
    pendingInitialMessage.value = null
  },
  { immediate: true },
)
</script>

<style scoped>
.chat-session-page {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}
</style>
