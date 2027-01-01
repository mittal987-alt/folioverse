export interface StructuredGenerationResult {
  content: string;
  provider: string;
  totalTokens: number | null;
}

export interface AIProvider {
  readonly id: string;
  generateJson(
    systemPrompt: string,
    userContent: string,
    maxCompletionTokens: number,
  ): Promise<StructuredGenerationResult>;
}
