<template>
  <section class="message-area" aria-label="Conversation">
    <div v-if="messages.length" class="message-list" aria-live="polite">
      <div v-for="message in messages" :key="message.id" class="message-row">
        <MessageBubble :message="message" />
      </div>
    </div>
    <p v-else class="message-area__empty">No messages yet.</p>
  </section>
</template>

<script setup lang="ts">
const { history } = defineProps<{
  history: Message[]
}>()

const messages = computed(() => [...history].reverse())
</script>

<style scoped>
.message-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  overflow-y: auto;
  padding: 1rem;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  list-style: none;
  margin: 0;
  padding: 0;
}

.message-row {
  width: 100%;
}

.message-area__empty {
  color: var(--el-text-color-secondary, #909399);
  text-align: center;
  margin: 0;
}
</style>
