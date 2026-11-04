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
  url: string;
}

export interface ProviderListResponse {
  providers: ProviderOption[];
}

export interface CreateProviderOptions {
  id: string;
  type: ProviderType;
  model: string;
  url: string;
  apiKey: string;
}

export interface UpdateProviderOptions extends Omit<CreateProviderOptions, 'apiKey'> {
  apiKey?: string;
}

export interface ProviderMutationResponse {
  provider: ProviderOption;
}

export type ProviderType = 'openai' | 'anthropic';