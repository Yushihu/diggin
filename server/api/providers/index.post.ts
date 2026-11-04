import type { ProviderMutationResponse } from '../../../shared/types/config'
import { parseProviderOptions } from '../../utils/providerOptions'

export default defineEventHandler(
  async (event): Promise<ProviderMutationResponse> => {
    const body = await readBody<unknown>(event)
    const options = parseProviderOptions(body, true)
    const provider = await withTransaction(event, () => {
      const aiConfigService =
        event.context.injector.resolve(aiConfigServiceToken)
      return aiConfigService.addProvider(options).provider
    })

    return {
      provider: {
        id: provider.id,
        type: provider.type,
        model: provider.model,
        url: provider.url,
      },
    }
  },
)
