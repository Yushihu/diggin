<template>
  <div class="message-row" :class="`message-row--${message.role}`">
    <article class="message">
      <h2 class="message__role">{{ message.role }}</h2>
      <div v-if="unanchoredSubSessions.length" class="message__subsessions">
        <el-tag
          v-for="subSession in unanchoredSubSessions"
          :key="subSession.id"
          class="message__subsession-chip"
          size="small"
          @click="navigateToSubSession(subSession.id)"
        >
          {{ subSession.title }}
        </el-tag>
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
        ref="contentRoot"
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
import { createVNode, getCurrentInstance, render } from 'vue'
import MarkdownRender from 'markstream-vue'
import 'markstream-vue/index.css'
import type { ChatStatus } from 'ai';
import SubSessionTag from './SubSessionTag.vue'

const props = defineProps<{
  message: ChatUIMessage
  status: ChatStatus
}>()

const emit = defineEmits<{
  'send-to-chat': [string]
  'discuss': [{ text: string, selection: SourceSelection | null }]
}>()

const { toSession } = useSessionNavigation()
const subSessions = computed(() => props.message.metadata?.subSessions ?? [])
const anchoredSubSessions = computed(() =>
  subSessions.value.filter((subSession) => subSession.selection),
)
const unanchoredSubSessions = computed(() =>
  subSessions.value.filter((subSession) => !subSession.selection),
)
const contentRoot = ref<ComponentPublicInstance | null>(null)
const appContext = getCurrentInstance()?.appContext
const mountedTags: HTMLElement[] = []
let observer: MutationObserver | null = null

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

watch(
  [content, isFinal, () => props.message.metadata?.subSessions],
  () => nextTick(applyAnchors),
)

// MiniMenu is removed while waiting, so the content element can appear after mount.
watch(contentRoot, () => {
  nextTick(() => {
    applyAnchors()
    observeContent(contentElement())
  })
})

onMounted(() => {
  nextTick(() => {
    applyAnchors()
    observeContent(contentElement())
  })
})

onBeforeUnmount(() => {
  clearTags()
  observer?.disconnect()
  observer = null
})

function contentElement(): HTMLElement | null {
  const instance = contentRoot.value
  if (!instance) return null
  return instance.$el as HTMLElement
}

function observeContent(element: HTMLElement | null) {
  if (!element) return
  observer?.disconnect()
  observer = new MutationObserver(() => {
    if (anchorsApplied()) return
    applyAnchors()
  })
  observer.observe(element, { childList: true, subtree: true })
}

function anchorsApplied(): boolean {
  const element = contentElement()
  if (!element) return true
  return element.querySelectorAll(SUBSESSION_TAG_SELECTOR).length >= anchoredSubSessions.value.length
}

function applyAnchors() {
  const element = contentElement()
  if (!element) return

  clearTags()
  if (isFinal.value) {
    const text = renderedText(element)
    for (const subSession of anchoredSubSessions.value) {
      const selection = locateSelection(text, subSession.selection!)
      if (!selection) continue
      insertTag(element, subSession, selection.end)
    }
  }
  // Drop records produced by our own DOM changes.
  observer?.takeRecords()
}

// Text of the message in the same offset space used when the selection was
// captured: text nodes in document order, excluding injected tag text.
function renderedText(container: HTMLElement): string {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
  const parts: string[] = []
  let node: Node | null
  while ((node = walker.nextNode())) {
    if ((node as Text).parentElement?.closest(SUBSESSION_TAG_SELECTOR)) continue
    if (node.nodeValue) parts.push(node.nodeValue)
  }
  return parts.join('')
}

function locateSelection(
  text: string,
  selection: SourceSelection,
): SourceSelection | null {
  if (text.slice(selection.start, selection.end) === selection.text) {
    return selection
  }
  // Renderer drift: look for the quote near the original offset.
  const index = text.indexOf(selection.text, Math.max(0, selection.start - 200))
  if (index < 0) return null
  return { start: index, end: index + selection.text.length, text: selection.text }
}

function insertTag(container: HTMLElement, subSession: SessionMetadata, offset: number) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
  let position = 0
  let node: Node | null
  while ((node = walker.nextNode())) {
    if ((node as Text).parentElement?.closest(SUBSESSION_TAG_SELECTOR)) continue
    const length = node.nodeValue?.length ?? 0
    if (offset <= position + length) {
      const host = document.createElement('span')
      host.setAttribute(SUBSESSION_TAG_ATTR, '')
      if (offset === position) {
        node.parentNode?.insertBefore(host, node)
      } else if (offset === position + length) {
        node.parentNode?.insertBefore(host, node.nextSibling)
      } else {
        const right = (node as Text).splitText(offset - position)
        right.parentNode?.insertBefore(host, right)
      }
      mountTag(host, subSession)
      return
    }
    position += length
  }
}

function mountTag(host: HTMLElement, subSession: SessionMetadata) {
  const vnode = createVNode(SubSessionTag, {
    sessionId: subSession.id,
    title: subSession.title,
  })
  if (appContext) vnode.appContext = appContext
  render(vnode, host)
  mountedTags.push(host)
}

function clearTags() {
  for (const host of mountedTags) {
    render(null, host)
    host.remove()
  }
  mountedTags.length = 0
}

function navigateToSubSession(sessionId: string) {
  if (sessionId) {
    toSession(sessionId)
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
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 0.5rem;
}

.message__subsession-chip {
  cursor: pointer;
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
