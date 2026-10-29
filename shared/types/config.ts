export interface Provider {
  id: string;
  type: ProviderType;
  model: string;
  url: string;
  apiKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ProviderType = 'openai' | 'anthropic';