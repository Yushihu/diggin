<template>
  <div class="message-row" :class="`message-row--${message.role}`">
    <article class="message">
      <h2 class="message__role">{{ message.role }}</h2>
      <p class="message__content">{{ content }}</p>
    </article>
  </div>
</template>

<script setup lang="ts">
import type { UIMessage } from 'ai'

const props = defineProps<{
  message: UIMessage
}>()

const content = computed(() =>
  props.message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join(''),
)
</script>

<style scoped>
.message-row {
  display: flex;
}

.message-row--user {
  justify-content: flex-end;
}

.message {
  max-width: min(42rem, 85%);
  border-radius: 0.75rem;
  background: var(--el-fill-color-light, #f5f7fa);
  padding: 0.75rem 1rem;
}

.message-row--user .message {
  background: var(--el-color-primary-light-9, #ecf5ff);
}

.message__role {
  margin: 0 0 0.35rem;
  color: var(--el-text-color-secondary, #909399);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.message__content {
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
</style>
