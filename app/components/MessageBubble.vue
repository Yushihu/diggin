<template>
  <div class="message-row" :class="`message-row--${message.role}`">
    <article class="message">
      <h2 class="message__role">{{ message.role }}</h2>
      <div
        class="message__content"
        @mouseup="updateSelectionMenu"
      >
        <MarkdownRender mode="chat" :content="content" :final="final" />
      </div>
    </article>
    <el-dropdown
      ref="selectionDropdown"
      :trigger="[]"
      virtual-triggering
      :virtual-ref="selectionAnchor"
      placement="left-start"
      :show-arrow="false"
      @command="handleMenuCommand"
    >
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="copy" :disabled="!selectedText">
            Copy
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { ElMessage, type DropdownInstance } from 'element-plus'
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

const selectionDropdown = ref<DropdownInstance>()
const selectedText = ref('')
const selectedTextRect = ref<DOMRect | null>(null)
const selectionAnchor = {
  getBoundingClientRect() {
    // const contentRect = messageContent.value?.getBoundingClientRect()
    // if (!contentRect) return new DOMRect()

    // const selectionRect = selectedTextRect.value
    // const ret = new DOMRect(
    //   selectionRect?.left ?? contentRect.left,
    //   selectionRect?.top ?? contentRect.top,
    //   0,
    //   selectionRect?.height ?? 0,
    // )
    // console.log('selection anchor rect', ret)
    // return ret
    return selectedTextRect.value ?? {height: 0, width: 0, top: 0, left: 0, right: 0, bottom: 0} as DOMRect
  },
}

function updateSelectionMenu() {
  const selection = window.getSelection()
  // const contentElement = messageContent.value
  console.log('selection', selection, selection?.toString())
  if (
    !selection ||
    selection.isCollapsed ||
    selection.toString().length === 0
  ) {
    console.log('close dropdown')
    selectedText.value = ''
    selectedTextRect.value = null
    selectionDropdown.value?.handleClose()
    return
  }

  selectedText.value = selection.toString()
  selectedTextRect.value = DOMRect.fromRect(selection.getRangeAt(0).getBoundingClientRect())
  console.log('open dropdown', selectedTextRect.value)
  selectionDropdown.value?.handleOpen()
}

async function handleMenuCommand(command: unknown) {
  if (command !== 'copy') return

  try {
    await navigator.clipboard.writeText(selectedText.value)
  } catch (error) {
    ElMessage.error(error instanceof Error ? `Unable to copy selection: ${error.message}` : 'Unable to copy selection.')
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
