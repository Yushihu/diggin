<template>
  <el-drawer
    :model-value="modelValue"
    title="Provider settings"
    direction="rtl"
    size="min(480px, 90vw)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template v-if="view === 'list'">
      <el-alert
        v-if="error"
        title="Unable to load providers."
        :description="error"
        type="error"
        show-icon
        :closable="false"
        class="section-alert"
      />
      <el-skeleton v-if="pending" :rows="3" animated />
      <template v-else>
        <el-empty
          v-if="providers.length === 0"
          description="No providers configured."
        />
        <div v-else class="provider-list">
          <div
            v-for="provider in providers"
            :key="provider.id"
            class="provider-entry"
          >
            <div class="provider-details">
              <strong>{{ provider.id }}</strong>
              <el-text type="info" size="small">
                {{ provider.type }} · {{ provider.model }}
              </el-text>
            </div>
            <el-button @click="editProvider(provider)">Edit</el-button>
          </div>
        </div>
      </template>
      <el-button
        type="primary"
        class="add-provider-button"
        @click="addProvider"
      >
        Add provider
      </el-button>
    </template>

    <template v-else>
      <el-button link class="back-button" @click="view = 'list'">
        Back to providers
      </el-button>
      <el-alert
        v-if="errorMessage"
        :title="errorMessage"
        type="error"
        show-icon
        :closable="false"
        class="section-alert"
      />
      <el-form label-position="top" @submit.prevent="saveProvider">
        <el-form-item label="Provider ID" required>
          <el-input
            v-model="form.id"
            :disabled="!!editingProvider || saving"
            placeholder="e.g. my-provider"
            autocomplete="off"
          />
        </el-form-item>
        <el-form-item label="Provider type" required>
          <el-select
            v-model="form.type"
            :disabled="saving"
            style="width: 100%"
            @change="handleProviderTypeChange"
          >
            <el-option label="OpenAI-compatible" value="openai" />
            <el-option label="Anthropic" value="anthropic" />
          </el-select>
        </el-form-item>
        <el-form-item label="Model" required>
          <el-input
            v-model="form.model"
            :disabled="saving"
            placeholder="Model name"
          />
        </el-form-item>
        <el-form-item label="Base URL" required>
          <el-input
            v-model="form.url"
            :disabled="saving"
            placeholder="https://api.example.com/v1"
            autocomplete="url"
          />
        </el-form-item>
        <el-form-item label="API key" :required="!editingProvider">
          <el-input
            v-model="form.apiKey"
            :disabled="saving"
            type="password"
            show-password
            autocomplete="new-password"
            :placeholder="
              editingProvider
                ? 'Leave blank to keep the current API key'
                : 'Enter an API key'
            "
          />
        </el-form-item>
        <div class="form-actions">
          <el-button :disabled="saving" @click="view = 'list'"
            >Cancel</el-button
          >
          <el-button type="primary" :loading="saving" native-type="submit">
            {{ editingProvider ? 'Save changes' : 'Add provider' }}
          </el-button>
        </div>
      </el-form>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
  providers: ProviderOption[]
  pending: boolean
  error?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  saved: [providerId: string]
}>()

const view = ref<'list' | 'form'>('list')
const editingProvider = ref<ProviderOption>()
const saving = ref(false)
const errorMessage = ref('')
const form = reactive({
  id: '',
  type: 'openai' as ProviderType,
  model: '',
  url: 'https://api.openai.com/v1',
  apiKey: '',
})
const previousType = ref<ProviderType>('openai')
const defaultUrls: Record<ProviderType, string> = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com/v1',
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      view.value = 'list'
      errorMessage.value = ''
    }
  },
)

function addProvider() {
  editingProvider.value = undefined
  form.id = ''
  form.type = 'openai'
  form.model = ''
  form.url = defaultUrls.openai
  form.apiKey = ''
  previousType.value = form.type
  errorMessage.value = ''
  view.value = 'form'
}

function editProvider(provider: ProviderOption) {
  editingProvider.value = provider
  form.id = provider.id
  form.type = provider.type
  form.model = provider.model
  form.url = provider.url
  form.apiKey = ''
  previousType.value = form.type
  errorMessage.value = ''
  view.value = 'form'
}

function handleProviderTypeChange(type: ProviderType) {
  if (form.url === defaultUrls[previousType.value]) {
    form.url = defaultUrls[type]
  }
  previousType.value = type
}

async function saveProvider() {
  if (saving.value) return

  const options = {
    id: form.id.trim(),
    type: form.type,
    model: form.model.trim(),
    url: form.url.trim(),
  }
  const apiKey = form.apiKey.trim()
  if (
    !options.id ||
    !options.model ||
    !options.url ||
    (!editingProvider.value && !apiKey)
  ) {
    errorMessage.value = 'Fill in all required fields.'
    return
  }

  try {
    const url = new URL(options.url)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('Invalid URL protocol')
    }
  } catch {
    errorMessage.value = 'Base URL must be a valid HTTP(S) URL.'
    return
  }

  errorMessage.value = ''
  saving.value = true
  try {
    const saved = editingProvider.value
      ? await useUpdateProvider({ ...options, ...(apiKey ? { apiKey } : {}) })
      : await useCreateProvider({ ...options, apiKey })
    emit('saved', saved.provider.id)
    view.value = 'list'
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    saving.value = false
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to save provider.'
}
</script>

<style scoped>
.section-alert {
  margin-bottom: 1rem;
}

.provider-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.provider-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--el-border-radius-base);
}

.provider-details {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
}

.add-provider-button {
  width: 100%;
  margin-top: 1rem;
}

.back-button {
  margin-bottom: 1rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
