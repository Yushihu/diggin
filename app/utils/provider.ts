export function createProvider(options: CreateProviderOptions) {
  return $fetch<ProviderMutationResponse>('/api/providers', {
    method: 'POST',
    body: options,
  })
}

export function updateProvider(options: UpdateProviderOptions) {
  return $fetch<ProviderMutationResponse>('/api/providers', {
    method: 'PUT',
    body: options,
  })
}
