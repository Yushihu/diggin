export interface Provider {
  id: string;
  type: ProviderType;
  model: string;
  url: string;
  apiKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderOption {
  id: string;
  type: ProviderType;
  model: string;
}

export interface ProviderListResponse {
  providers: ProviderOption[];
}

export type ProviderType = 'openai' | 'anthropic';