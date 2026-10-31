export function useFetchProviders() {
  return useFetch<ProviderListResponse>('/api/providers')
}
