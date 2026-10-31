<template>
  <section class="message-area" aria-label="Conversation">
    <ol v-if="messages.length" class="message-list" aria-live="polite">
      <li v-for="message in messages" :key="message.id">
        <MessageBubble :message="message" />
      </li>
    </ol>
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
  height: 100%;
  overflow-y: auto;
  padding: 1rem;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.message-area__empty {
  color: var(--el-text-color-secondary, #909399);
  text-align: center;
}
</style>
