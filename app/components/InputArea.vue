<template>
  <el-form label-position="top" aria-label="Send a message" @submit.prevent="submitMessage">
    <el-form-item label="Provider">
      <el-select
        :model-value="providerId"
        :disabled="disabled || providersPending || providers.length === 0"
        :loading="providersPending"
        placeholder="Select a provider"
        style="width: 100%"
        @update:model-value="emit('update:providerId', $event)"
      >
        <el-option
          v-for="provider in providers"
          :key="provider.id"
          :label="`${provider.type} · ${provider.model}`"
          :value="provider.id"
        />
      </el-select>
    </el-form-item>
    <el-alert
      v-if="providersError"
      title="Unable to load providers."
      :description="providersError.message"
      type="error"
      show-icon
      :closable="false"
    />
    <el-text v-else-if="!providersPending && providers.length === 0" type="info">
      No providers configured.
    </el-text>
    <el-form-item label="Your message">
      <el-input
        id="message-input"
        v-model="draft"
        name="message"
        type="textarea"
        :disabled="disabled"
        :autosize="{ minRows: 3, maxRows: 8 }"
        placeholder="Write a message..."
        @keydown.ctrl.enter.prevent="submitMessage"
        @keydown.meta.enter.prevent="submitMessage"
      />
    </el-form-item>
    <el-form-item>
      <el-button
        type="primary"
        native-type="submit"
        :disabled="!canSubmit || !providerId || disabled"
      >
        Send
      </el-button>
    </el-form-item>
    <el-text type="info" size="small">
      Press Ctrl+Enter or ⌘+Enter to send.
    </el-text>
  </el-form>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:providerId': [value: string]
  submit: [message: string]
}>()

const props = withDefaults(defineProps<{
  modelValue?: string
  providerId?: string
  disabled?: boolean
}>(), {
  modelValue: '',
})

const draft = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value),
})
const providerId = computed(() => props.providerId ?? '')
const canSubmit = computed(() => draft.value.trim().length > 0)
const {
  data: providerData,
  pending: providersPending,
  error: providersError,
} = useFetchProviders()
const providers = computed(() => providerData.value?.providers ?? [])

function submitMessage() {
  const message = draft.value.trim()
  if (!message || !providerId.value || props.disabled) return
  emit('submit', message)
}
</script>
