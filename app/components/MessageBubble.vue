<template>
  <div class="message-row" :class="`message-row--${message.role}`">
    <article class="message" @contextmenu.prevent="openContextMenu">
      <h2 class="message__role">{{ message.role }}</h2>
      <div class="message__content">
        <MarkdownRender mode="chat" :content="content" :final="final" />
      </div>
    </article>
    <div
      v-if="contextMenuVisible"
      class="message-context-menu"
      role="menu"
      :style="{ left: `${contextMenuPosition.x}px`, top: `${contextMenuPosition.y}px` }"
      @click.stop
    >
      <button
        class="message-context-menu__item"
        role="menuitem"
        :disabled="!selectedText"
        @click="copySelection"
      >
        Copy
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import MarkdownRender from 'markstream-vue'
import 'markstream-vue/index.css'
import type { UIMessage } from 'ai'

const props = defineProps<{
  message: UIMessage
  final: boolean
}>()

defineEmits<{
  // (e: 'copy', message: UIMessage): void
}>()

const content = computed(() =>
  props.message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join(''),
)

const contextMenuVisible = ref(false)
const contextMenuPosition = ref({ x: 0, y: 0 })
const selectedText = ref('')

function openContextMenu(event: MouseEvent) {
  selectedText.value = window.getSelection()?.toString() ?? ''
  const menuWidth = 176
  const menuHeight = 48
  contextMenuPosition.value = {
    x: Math.max(0, Math.min(event.clientX, window.innerWidth - menuWidth)),
    y: Math.max(0, Math.min(event.clientY, window.innerHeight - menuHeight)),
  }
  contextMenuVisible.value = true
  document.addEventListener('click', closeContextMenu)
  document.addEventListener('keydown', onContextMenuKeydown)
}

function closeContextMenu() {
  contextMenuVisible.value = false
  document.removeEventListener('click', closeContextMenu)
  document.removeEventListener('keydown', onContextMenuKeydown)
}

function onContextMenuKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeContextMenu()
}

async function copySelection() {
  try {
    await navigator.clipboard.writeText(selectedText.value)
  } catch (error) {
    ElMessage.error(error instanceof Error ? `Unable to copy selection: ${error.message}` : 'Unable to copy selection.')
  } finally {
    closeContextMenu()
  }
}

onBeforeUnmount(closeContextMenu)
</script>

<style scoped>
.message-row {
  display: flex;
}

.message-row--user {
  justify-content: flex-end;
}

.message {
  position: relative;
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

.message-context-menu {
  position: fixed;
  z-index: 2000;
  min-width: 10rem;
  padding: 0.25rem;
  border: 1px solid var(--el-border-color-light, #e4e7ed);
  border-radius: 0.375rem;
  background: var(--el-bg-color, #fff);
  box-shadow: var(--el-box-shadow-light);
}

.message-context-menu__item {
  display: block;
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: var(--el-text-color-primary, #303133);
  cursor: pointer;
  text-align: left;
}

.message-context-menu__item:hover,
.message-context-menu__item:focus-visible {
  background: var(--el-fill-color-light, #f5f7fa);
  outline: none;
}

.message-context-menu__item:disabled {
  color: var(--el-text-color-placeholder, #a8abb2);
  cursor: not-allowed;
}
</style>
