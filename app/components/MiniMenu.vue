<template>
  <div class="mini-menu" @mouseup="updateSelectionMenu">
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
  'discuss': [string]
}>()

const selectionDropdown = ref<DropdownInstance>()
const selectedText = ref('')
const selectedTextRect = ref<DOMRect | null>(null)
const selectionAnchor = {
  getBoundingClientRect() {
    return selectedTextRect.value ?? new DOMRect()
  },
}

function updateSelectionMenu() {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    selectedText.value = ''
    selectedTextRect.value = null
    selectionDropdown.value?.handleClose()
    return
  }

  const text = selection.toString()
  if (!text) {
    selectedText.value = ''
    selectedTextRect.value = null
    selectionDropdown.value?.handleClose()
    return
  }

  selectedText.value = text
  selectedTextRect.value = DOMRect.fromRect(
    selection.getRangeAt(0).getBoundingClientRect(),
  )
  selectionDropdown.value?.handleOpen()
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
  'discuss': () => emit('discuss', selectedText.value),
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