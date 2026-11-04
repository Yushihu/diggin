import type { ProviderListResponse } from '../../../shared/types/config'

export default defineEventHandler(
  async (event): Promise<ProviderListResponse> => {
    const providers = await withTransaction(event, () => {
      const aiConfigService =
        event.context.injector.resolve(aiConfigServiceToken)
      return aiConfigService
        .listProvider()
        .providers.map(({ id, type, model, url }) => ({
          id,
          type,
          model,
          url,
        }))
    })

    return { providers }
  },
)
