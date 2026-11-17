<template>
  <div class="message-area-container">
    <section ref="container" class="message-area" aria-label="Conversation" @scroll="onScroll">
      <div v-if="messages.length" class="message-list" aria-live="polite">
        <div
          v-for="(message, index) in messages"
          :key="message.id"
          class="message-row"
        >
          <MessageBubble
            :message="message"
            :final="!isStreaming || index !== messages.length - 1"
            :ref="(el) => message.role === 'user' && setLastUserMsg(el)"
            @send-to-chat="emit('send-to-chat', $event)"
            @discuss="emit('discuss', { content: $event, index: index })"
          />
        </div>
      </div>
      <p v-else class="message-area__empty">No messages yet.</p>
    </section>
    <div v-if="showBottomButton" class="message-area__bottom-button">
      <el-button :icon="Bottom" aria-label="Scroll to Bottom" @click="scrollToBottom" circle />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Bottom } from '@element-plus/icons-vue'

const emit = defineEmits<{
  'send-to-chat': [string]
  'discuss': [{content: string, index: number}]
}>()

const { messages, isStreaming } = defineProps<{
  messages: ChatUIMessage[]
  isStreaming: boolean
}>()
const lastUserMsg = ref<Element | null>(null)
const container = ref<Element | null>(null)
const showBottomButton = ref(false)
let scrollPostion = 0

function setLastUserMsg(el: ElementRef) {
  if (el === null || el instanceof Element) {
    lastUserMsg.value = el 
  } else {
    lastUserMsg.value = el.$el as HTMLElement
  }
}

watch(
  () => messages.length,
  () => {
    console.log('messages.length changed')
    nextTick(() => {
      if (lastUserMsg.value) {
        lastUserMsg.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })
  },
)

function onScroll() {
  if (container.value) {
    const { scrollTop, scrollHeight, clientHeight } = container.value
    scrollPostion = scrollTop
    console.log("move to", scrollPostion)
    if (scrollHeight - scrollTop - clientHeight > 100) {
      showBottomButton.value = true
    } else {
      showBottomButton.value = false
    }
  }
}

function scrollToBottom() {
  if (container.value) {
    container.value.scrollTop = container.value.scrollHeight
  }
}

onActivated(() => {
  const pre = scrollPostion
  if (!container.value || pre <= 0) return
  nextTick(() => {
    requestAnimationFrame(() => {
      if (container.value) {
        container.value.scrollTop = pre
        console.log('resume', pre)
      }
    })
  })
})

</script>

<style scoped>
.message-area-container {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
}

.message-area {
  flex: 1;
  display: flex;
  align-items: stretch;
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

.message-area__bottom-button {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  justify-content: center;
}
</style>
