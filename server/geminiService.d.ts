export interface ServiceResponse {
  status: number;
  payload: Record<string, unknown>;
}

export function isGeminiConfigured(): boolean;
export function buildFaqFallback(question: string): string;
export function buildDescriptionFallback(input: {
  title?: string;
  category?: string;
  condition?: string;
  notes?: string;
  meetupPoint?: string;
}): string;
export function handleHelperQuery(body: unknown): Promise<ServiceResponse>;
export function handleDescriptionSuggestion(body: unknown): Promise<ServiceResponse>;
export function handlePriceGuidance(body: unknown): Promise<ServiceResponse>;
