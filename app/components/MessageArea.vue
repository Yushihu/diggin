<template>
  <div class="message-area-container">
    <section
      ref="container"
      class="message-area" aria-label="Conversation"
      @scroll="onScroll"
      @wheel="onWheel"
      @scrollend="onScrollend"
    >
      <div v-if="messages.length" class="message-list" aria-live="polite">
        <div
          v-for="(message, index) in messages"
          :key="message.id"
          class="message-row"
        >
          <MessageBubble
            :message="message"
            :status="index !== messages.length - 1? 'ready': status"
            :ref="(el) => message.role === 'user' && setLastUserMsg(el)"
            @send-to-chat="emit('send-to-chat', $event)"
            @discuss="emit('discuss', { ...$event, index })"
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
import type { ChatStatus } from 'ai';

const emit = defineEmits<{
  'send-to-chat': [string]
  'discuss': [{ text: string, selection: SourceSelection | null, index: number }]
}>()

const { messages, status } = defineProps<{
  messages: ChatUIMessage[]
  status: ChatStatus
}>()

const lastUserMsg = ref<Element | null>(null)
const container = ref<Element | null>(null)
const showBottomButton = ref(false)
let scrollPostion = 0
let triggerAutoScroll = false

const autoScroll = useAutoScroll(container)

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
    nextTick(() => {
      if (lastUserMsg.value) {
        lastUserMsg.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
        startAutoScroll()
      }
    })
  },
)

function startAutoScroll() {
  triggerAutoScroll = true
}

function pauseAutoScroll() {
  triggerAutoScroll = false
  autoScroll.pause()
}

function onWheel() {
  pauseAutoScroll()
}

function onScrollend() {
  if(triggerAutoScroll) {
    triggerAutoScroll = false
    autoScroll.start()
  }
}

function onScroll() {
  if (container.value) {
    const { scrollTop, scrollHeight, clientHeight } = container.value
    scrollPostion = scrollTop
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
  setTimeout(() => {
    if (container.value) {
      container.value.scrollTop = pre
    }
  }, 200)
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
