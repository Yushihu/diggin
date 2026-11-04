import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { eq } from "drizzle-orm";
import type { CreateProviderOptions, Provider, UpdateProviderOptions } from "../../shared/types/config";
import { providers } from "../db/schema";
import type { SqlClient } from "../types/db";
import { dbToken } from "../utils/tiTokens";

const defaultProviders = [
  {
    id: "openai",
    type: "openai",
    model: "gpt-4.1-mini",
    url: "https://api.openai.com/v1",
  },
  {
    id: "anthropic",
    type: "anthropic",
    model: "claude-sonnet-4-5",
    url: "https://api.anthropic.com/v1",
  },
] satisfies Pick<Provider, "id" | "type" | "model" | "url">[];

const defaultProviderIds = new Set(defaultProviders.map(({ id }) => id));

export class AiConfigService {
  constructor(
    private db: SqlClient,
  ) {
    const now = new Date();
    this.db.insert(providers)
      .values(defaultProviders.map((provider) => ({
        ...provider,
        apiKey: "",
        createdAt: now,
        updatedAt: now,
      })))
      .onConflictDoNothing()
      .run();
  }

  static inject = [dbToken] as const

  addProvider(options: CreateProviderOptions) {
    const existing = this.db.select({ id: providers.id }).from(providers)
      .where(eq(providers.id, options.id))
      .get();
    if (existing) {
      throw createError({
        statusCode: 409,
        statusMessage: `Provider ID "${options.id}" is already in use`,
      });
    }

    const now = new Date();
    const provider = { ...options, createdAt: now, updatedAt: now };
    if (defaultProviderIds.has(provider.id)) {
      throw createError({
        statusCode: 409,
        statusMessage: `Provider ID "${provider.id}" is reserved for a built-in provider`,
      });
    }

    const row = this.db.insert(providers).values(provider).returning().get();
    return { provider: row };
  }

  updateProvider(options: UpdateProviderOptions) {
    const current = this.getProvider(options.id).provider;
    const row = this.db.update(providers)
      .set({
        type: options.type,
        model: options.model,
        url: options.url,
        apiKey: options.apiKey?.trim() || current.apiKey,
        updatedAt: new Date(),
      })
      .where(eq(providers.id, options.id))
      .returning()
      .get();
    return { provider: row };
  }

  listProvider() {
    const rows = this.db.select().from(providers).all();
    return { providers: rows };
  }

  removeProvider(providerId: string) {
    if (defaultProviderIds.has(providerId)) {
      throw createError({
        statusCode: 409,
        statusMessage: `Built-in provider "${providerId}" cannot be removed`,
      });
    }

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
    if (!provider.apiKey.trim()) {
      throw createError({
        statusCode: 400,
        statusMessage: `API key is not configured for provider "${providerId}"`,
      });
    }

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
