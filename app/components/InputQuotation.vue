<template>
  <el-card class="input-quotation" shadow="never">
    <div class="input-quotation__content">
      <blockquote>{{ quote }}</blockquote>
      <el-button
        :icon="Close"
        circle
        text
        native-type="button"
        aria-label="Remove quotation"
        @click="emit('remove')"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { Close } from '@element-plus/icons-vue'

const { quote } = defineProps<{ quote: string }>()
const emit = defineEmits<{
  remove: []
}>()
</script>

<style scoped>
.input-quotation {
  background-color: var(--el-fill-color-lighter, #fafafa);
}

.input-quotation :deep(.el-card__body) {
  padding: 0.5rem 0.75rem;
}

.input-quotation__content {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

blockquote {
  flex: 1;
  min-width: 0;
  margin: 0;
  color: var(--el-text-color-regular, #606266);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>