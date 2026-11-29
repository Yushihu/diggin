<template>
  <el-tooltip :content="title" placement="top">
    <el-icon
      class="message__subsession-tag"
      @click="navigate"
    >
      <ChatDotSquare />
    </el-icon>
  </el-tooltip>
</template>

<script setup lang="ts">
import { ChatDotSquare } from '@element-plus/icons-vue'

const props = defineProps<{
  sessionId: string
  title: string
}>()

const { toSession } = useSessionNavigation()

function navigate() {
  toSession(props.sessionId)
}
</script>

<style scoped>
.message__subsession-tag {
  margin-left: 0.25em;
  vertical-align: middle;
  color: var(--el-color-primary);
  cursor: pointer;
  user-select: none;
}

.message__subsession-tag:hover {
  color: var(--el-color-primary-dark-2);
}
</style>
