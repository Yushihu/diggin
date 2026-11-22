<template>
  <div class="message-row" :class="`message-row--${message.role}`">
    <article class="message">
      <h2 class="message__role">{{ message.role }}</h2>
      <div v-if="subSessions.length" class="message__subsessions">
        <el-select
          v-model="selectedSubSession"
          class="message__subsessions-select"
          size="small"
          :placeholder="`Subsessions (${subSessions.length})`"
          @change="navigateToSubSession"
        >
          <el-option
            v-for="subSession in subSessions"
            :key="subSession.id"
            :label="subSession.title"
            :value="subSession.id"
          />
        </el-select>
      </div>
      <div v-if="message.metadata?.quotations?.length" class="message__quotations">
        <el-card
          v-for="(quotation, index) in message.metadata.quotations"
          :key="index"
          shadow="never"
          class="message__quotation"
        >
          <blockquote>{{ quotation }}</blockquote>
        </el-card>
      </div>
      <div v-if="isWaiting" class="message__waiting" role="status">
        <span>Waiting for a response</span>
        <span class="message__activity-indicator" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </div>
      <details v-if="reasoningContent" class="message__reasoning" :open="isThinking">
        <summary>
          <span>Thinking</span>
          <span v-if="isThinking" class="message__activity-indicator" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </summary>
        <MarkdownRender mode="chat" :content="reasoningContent" :final="isFinal" />
      </details>
      <MiniMenu
        v-if="!isWaiting"
        class="message__content"
        @send-to-chat="emit('send-to-chat', $event)"
        @discuss="emit('discuss', $event)"
      >
        <MarkdownRender mode="chat" :content="content" :final="isFinal" />
      </MiniMenu>
    </article>
  </div>
</template>

<script setup lang="ts">
import MarkdownRender from 'markstream-vue'
import 'markstream-vue/index.css'
import type { ChatStatus } from 'ai';

const props = defineProps<{
  message: ChatUIMessage
  status: ChatStatus
}>()

const emit = defineEmits<{
  'send-to-chat': [string]
  'discuss': [string]
}>()

const { toSession } = useSessionNavigation()
const subSessions = computed(() => props.message.metadata?.subSessions ?? [])
const selectedSubSession = ref('')

const content = computed(() =>
  props.message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join(''),
)
const reasoningParts = computed(() =>
  props.message.parts
    .filter((part) => part.type === 'reasoning')
)
const reasoningContent = computed(() =>
  reasoningParts.value.map((part) => part.text).join(''),
)
const isThinking = computed(() =>
  reasoningParts.value.some((part) => part.state === 'streaming'),
)
const isFinal = computed(() => props.status === 'ready' || props.status === 'error')
const isWaiting = computed(() => props.status === 'submitted')

function navigateToSubSession(sessionId: string) {
  if (sessionId) {
    toSession(sessionId)
    selectedSubSession.value = ''
  }
}
</script>

<style scoped>
.message-row {
  position: relative;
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
  overflow-wrap: anywhere;
}

.message__waiting {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--el-text-color-secondary, #909399);
}

.message__reasoning {
  margin-bottom: 0.75rem;
  color: var(--el-text-color-secondary, #909399);
}

.message__reasoning summary {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
}

.message__activity-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
}

.message__activity-indicator > span {
  width: 0.25rem;
  height: 0.25rem;
  border-radius: 50%;
  background: currentColor;
  animation: activity-pulse 1.2s ease-in-out infinite;
}

.message__activity-indicator > span:nth-child(2) {
  animation-delay: 0.15s;
}

.message__activity-indicator > span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes activity-pulse {
  0%, 60%, 100% {
    opacity: 0.35;
    transform: translateY(0);
  }

  30% {
    opacity: 1;
    transform: translateY(-0.2rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .message__activity-indicator > span {
    animation: none;
  }
}

.message__reasoning > :deep(.node-slot:first-of-type .node-content > :first-child) {
  margin-top: 0.5rem;
}

.message__subsessions {
  position: sticky;
  top: 0;
  z-index: 1;
  margin-bottom: 0.5rem;
  background: inherit;
}

.message__subsessions-select {
  width: min(16rem, 100%);
}

.message__quotations {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.message__quotation {
  background-color: var(--el-fill-color-lighter, #fafafa);
}

.message__quotation :deep(.el-card__body) {
  padding: 0.5rem 0.75rem;
}

.message__quotation blockquote {
  margin: 0;
  color: var(--el-text-color-secondary, #909399);
  font-size: 0.875rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.message__content :deep(.node-slot:first-of-type .node-content > :first-child) {
  margin-top: 0;
}

.message__content :deep(.node-slot:last-of-type .node-content > :last-child) {
  margin-bottom: 0;
}

.message__content :deep(pre) {
  max-width: 100%;
  overflow-x: auto;
}

.message__content :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
}

.message-selection-dropdown {
  position: absolute;
  width: 0;
  height: 0;
  visibility: hidden;
}
</style>
