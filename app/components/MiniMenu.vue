<template>
  <div ref="root" class="mini-menu" @mouseup="updateSelectionMenu">
    <slot />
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
          <el-dropdown-item command="send-to-chat" :disabled="!selectedText">
            Send to Chat
          </el-dropdown-item>
          <el-dropdown-item command="discuss" :disabled="!selectedText">
            Discuss in new chat
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { ElMessage, type DropdownInstance } from 'element-plus'

const emit = defineEmits<{
  'send-to-chat': [string]
  'discuss': [{ text: string, selection: SourceSelection | null }]
}>()

const root = ref<HTMLElement>()
const selectionDropdown = ref<DropdownInstance>()
const selectedText = ref('')
const selectedSelection = ref<SourceSelection | null>(null)
const selectedTextRect = ref<DOMRect | null>(null)
const selectionAnchor = {
  getBoundingClientRect() {
    return selectedTextRect.value ?? new DOMRect()
  },
}

function updateSelectionMenu() {
  const selection = window.getSelection()
  const range = selection && selection.rangeCount > 0
    ? selection.getRangeAt(0)
    : null
  const text = selection?.toString() ?? ''

  if (
    !selection
    || selection.isCollapsed
    || !range
    || !text
    || !root.value
    || !root.value.contains(range.commonAncestorContainer)
  ) {
    clearSelection()
    return
  }

  selectedText.value = text
  selectedSelection.value = measureSelection(root.value, range, text)
  selectedTextRect.value = DOMRect.fromRect(range.getBoundingClientRect())
  selectionDropdown.value?.handleOpen()
}

function clearSelection() {
  selectedText.value = ''
  selectedSelection.value = null
  selectedTextRect.value = null
  selectionDropdown.value?.handleClose()
}

// Offsets live in the rendered-text space of the message: all text nodes in
// document order, excluding the text of injected sub-session tags.
function textLength(node: Node): number {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
  let length = 0
  let current: Node | null
  while ((current = walker.nextNode())) {
    if ((current as Text).parentElement?.closest(SUBSESSION_TAG_SELECTOR)) continue
    length += current.nodeValue?.length ?? 0
  }
  return length
}

function measureSelection(
  container: HTMLElement,
  range: Range,
  text: string,
): SourceSelection | null {
  const prefix = document.createRange()
  prefix.selectNodeContents(container)
  prefix.setEnd(range.startContainer, range.startOffset)
  const start = textLength(prefix.cloneContents())
  const end = start + textLength(range.cloneContents())
  if (end <= start) return null
  return { start, end, text }
}

async function handleCopy() {
  try {
    await navigator.clipboard.writeText(selectedText.value??'')
  } catch (error) {
    ElMessage.error(
      error instanceof Error
        ? `Unable to copy selection: ${error.message}`
        : 'Unable to copy selection.',
    )
  }
}

const handlers: Record<string, () => void> = {
  copy: handleCopy,
  'send-to-chat': () => emit('send-to-chat', selectedText.value),
  'discuss': () => emit('discuss', {
    text: selectedText.value,
    selection: selectedSelection.value,
  }),
}

async function handleMenuCommand(command: string) {
  const handler = handlers[command]
  if (!handler) {
    throw new Error(`No handler for command: ${command}`)
  }

  try {
    await handler()
  } catch (error) {
    ElMessage.error(
      error instanceof Error
        ? `Unable to copy selection: ${error.message}`
        : 'Unable to copy selection.',
    )
  }
}
</script>
