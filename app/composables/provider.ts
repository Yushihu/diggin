export function useFetchProviders() {
  return useFetch<ProviderListResponse>('/api/providers')
}

export function useCreateProvider(options: CreateProviderOptions) {
  return $fetch<ProviderMutationResponse>('/api/providers', {
    method: 'POST',
    body: options,
  })
}

export function useUpdateProvider(options: UpdateProviderOptions) {
  return $fetch<ProviderMutationResponse>('/api/providers', {
    method: 'PUT',
    body: options,
  })
}
