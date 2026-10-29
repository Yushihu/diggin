import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { eq } from "drizzle-orm";
import type { Provider } from "../../shared/types/config";
import { providers } from "../db/schema";
import type { SqlClient } from "../types/db";
import { dbToken } from "../utils/tiTokens";

export class AiConfigService {
  constructor(
    private db: SqlClient,
  ) {}

  static inject = [dbToken] as const

  addProvider(provider: Provider) {
    const row = this.db.insert(providers).values(provider).returning().get();
    return { provider: row };
  }

  listProvider() {
    const rows = this.db.select().from(providers).all();
    return { providers: rows };
  }

  removeProvider(providerId: string) {
    const row = this.db.delete(providers)
      .where(eq(providers.id, providerId))
      .returning()
      .get();
    if (!row) {
      throw createError({
        statusCode: 404,
        statusMessage: "Provider not found",
      });
    }
    return { provider: row };
  }

  getProvider(providerId: string) {
    const row = this.db.select().from(providers)
      .where(eq(providers.id, providerId))
      .get();
    if (!row) {
      throw createError({
        statusCode: 404,
        statusMessage: "Provider not found",
      });
    }
    return { provider: row };
  }

  getModel(providerId: string) {
    const { provider } = this.getProvider(providerId);
    if (provider.type === "anthropic") {
      return createAnthropic({
        apiKey: provider.apiKey,
        baseURL: provider.url,
      })(provider.model);
    }

    return createOpenAICompatible({
      name: "openai-compatible",
      apiKey: provider.apiKey,
      baseURL: provider.url,
    }).chatModel(provider.model);
  }
}
