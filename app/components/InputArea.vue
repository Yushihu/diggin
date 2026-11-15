<template>
  <el-form
    class="input-form"
    label-position="top"
    aria-label="Send a message"
    @submit.prevent="submitMessage"
  >
    <div class="provider-controls">
      <el-select
        ref="providerSelect"
        v-model="options.providerId"
        :disabled="providersPending || disabled"
        :loading="providersPending"
        placeholder="Select a provider"
      >
        <el-option
          v-for="provider in providers"
          :key="provider.id"
          :label="`${provider.id} · ${provider.type} · ${provider.model}`"
          :value="provider.id"
        />
        <template #footer>
          <el-button
            link
            class="provider-settings-button"
            :disabled="providersPending || disabled"
            @click="openProviderSettings"
          >
            Provider settings
          </el-button>
        </template>
      </el-select>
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

    <div v-if="options.quotations?.length" class="input-quotations">
      <InputQuotation
        v-for="(quote, index) in options.quotations"
        :key="index"
        :quote="quote"
        @remove="removeQuotation(index)"
      />
    </div>

    <el-input
      id="message-input"
      v-model="options.message"
      name="message"
      type="textarea"
      :disabled="disabled"
      :autosize="{ minRows: 3, maxRows: 8 }"
      placeholder="Write a message..."
      @keydown="handleMessageKeydown"
    />

    <div class="composer-actions">
      <el-text type="info" size="small">
        Press Enter to send, Shift+Enter for a new line.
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

const PROVIDER_PREFERENCE_KEY = 'diggin:providerId'
const options = defineModel<ChatOptions>({ required: true })
const emit = defineEmits<{
  submit: []
}>()

const props = defineProps<{
  disabled?: boolean
}>()

const providerId = computed(() => options.value.providerId ?? '')
const canSubmit = computed(() => options.value.message.trim().length > 0)
const providerSelect = ref<{ toggleMenu: (event?: Event) => void }>()
const {
  data: providerData,
  pending: providersPending,
  error: providersError,
  refresh: reloadProviderList,
} = useFetchProviders()
const providers = computed(() => providerData.value?.providers ?? [])
const providerSettingsVisible = ref(false)

watch(providerId, (id) => {
  if (import.meta.client && id) {
    localStorage.setItem(PROVIDER_PREFERENCE_KEY, id)
  }
})

onMounted(() => {
  const preferredProviderId = localStorage.getItem(PROVIDER_PREFERENCE_KEY)
  if (!providerId.value && preferredProviderId) {
    options.value.providerId = preferredProviderId
  }
})

function openProviderSettings() {
  providerSelect.value?.toggleMenu()
  providerSettingsVisible.value = true
}

function handleMessageKeydown(event: Event | KeyboardEvent) {
  if (!(event instanceof KeyboardEvent)) return
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
  event.preventDefault()
  submitMessage()
}

async function refreshProviders(providerId?: string) {
  await reloadProviderList()
  if (providerId) options.value.providerId = providerId
}

function submitMessage() {
  const message = options.value.message.trim()
  if (!message || !providerId.value || props.disabled) return
  emit('submit')
}

function removeQuotation(index: number) {
  options.value.quotations = (options.value.quotations ?? []).filter(
    (_, quotationIndex) => quotationIndex !== index,
  )
}
</script>

<style scoped>
.input-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.input-quotations {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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

.provider-settings-button {
  width: 100%;
  justify-content: flex-start;
}

.composer-actions {
  width: 100%;
  justify-content: space-between;
}
</style>
