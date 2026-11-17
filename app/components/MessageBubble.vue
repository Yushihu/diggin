<template>
  <div class="message-row" :class="`message-row--${message.role}`">
    <article class="message">
      <h2 class="message__role">{{ message.role }}</h2>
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
      <MiniMenu
        class="message__content"
        @send-to-chat="emit('send-to-chat', $event)"
        @discuss="emit('discuss', $event)"
      >
        <MarkdownRender mode="chat" :content="content" :final="final" />
      </MiniMenu>
      <div v-if="subSessions.length" class="message__subsessions">
        <el-popover placement="bottom-start" trigger="click" :width="280">
          <div class="message__subsessions-list">
            <el-button
              v-for="subSession in subSessions"
              :key="subSession.id"
              class="message__subsession"
              link
              @click="toSession(subSession.id)"
            >
              {{ subSession.title }}
            </el-button>
          </div>
          <template #reference>
            <el-button class="message__subsessions-toggle" link size="small">
              {{ subSessions.length }} {{ subSessions.length === 1 ? 'subsession' : 'subsessions' }}
            </el-button>
          </template>
        </el-popover>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import MarkdownRender from 'markstream-vue'
import 'markstream-vue/index.css'

const props = defineProps<{
  message: ChatUIMessage
  final: boolean
}>()

const emit = defineEmits<{
  'send-to-chat': [string]
  'discuss': [string]
}>()

const { toSession } = useSessionNavigation()
const subSessions = computed(() => props.message.metadata?.subSessions ?? [])

const content = computed(() =>
  props.message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join(''),
)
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

.message__subsessions {
  margin-top: 0.5rem;
}

.message__subsessions-toggle {
  padding: 0;
  color: var(--el-text-color-secondary, #909399);
  font-size: 0.75rem;
}

.message__subsessions-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.message__subsessions-list :deep(.el-button.is-link) {
  color: var(--el-text-color-regular, #606266);
}

.message__subsessions-list :deep(.el-button.is-link:hover) {
  color: var(--el-text-color-primary, #303133);
}

.message__subsession {
  height: auto;
  max-width: 100%;
  justify-content: flex-start;
  text-align: left;
  white-space: normal;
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
