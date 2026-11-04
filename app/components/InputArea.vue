<template>
  <el-form
    class="input-form"
    label-position="top"
    aria-label="Send a message"
    @submit.prevent="submitMessage"
  >
    <div class="provider-controls">
      <el-select
        :model-value="providerId"
        :disabled="providersPending"
        :loading="providersPending"
        placeholder="Select a provider"
        @update:model-value="handleProviderChange"
      >
        <el-option
          v-for="provider in providers"
          :key="provider.id"
          :label="`${provider.id} · ${provider.type} · ${provider.model}`"
          :value="provider.id"
        />
      </el-select>
      <el-button
        :disabled="providersPending"
        @click="providerSettingsVisible = true"
      >
        Provider settings
      </el-button>
    </div>

    <el-alert
      v-if="providersError"
      title="Unable to load providers."
      :description="providersError.message"
      type="error"
      show-icon
      :closable="false"
    />
    <el-text
      v-else-if="!providersPending && providers.length === 0"
      type="info"
    >
      No providers configured.
    </el-text>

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

    <div class="composer-actions">
      <el-text type="info" size="small">
        Press Ctrl+Enter or ⌘+Enter to send.
      </el-text>
      <el-button
        type="primary"
        native-type="submit"
        :disabled="!canSubmit || !providerId || disabled"
      >
        Send
      </el-button>
    </div>

    <ProviderSettingsDrawer
      v-model="providerSettingsVisible"
      :providers="providers"
      :pending="providersPending"
      :error="providersError?.message"
      @saved="refreshProviders"
    />
  </el-form>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:providerId': [value: string]
  submit: [message: string]
}>()

const props = withDefaults(
  defineProps<{
    modelValue?: string
    providerId?: string
    disabled?: boolean
  }>(),
  {
    modelValue: '',
  },
)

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
  refresh: reloadProviderList,
} = useFetchProviders()
const providers = computed(() => providerData.value?.providers ?? [])
const providerSettingsVisible = ref(false)

function handleProviderChange(value: string) {
  emit('update:providerId', value)
}

async function refreshProviders(providerId?: string) {
  await reloadProviderList()
  if (providerId) emit('update:providerId', providerId)
}

function submitMessage() {
  const message = draft.value.trim()
  if (!message || !providerId.value || props.disabled) return
  emit('submit', message)
}
</script>

<style scoped>
.input-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.provider-controls,
.composer-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.provider-controls .el-select {
  flex: 0 1 18rem;
  width: 18rem;
}

.composer-actions {
  width: 100%;
  justify-content: space-between;
}
</style>
