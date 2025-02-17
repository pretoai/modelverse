export interface PlaygroundConfig {
  maxInputLength: number;
  supportedInputTypes: string[];
  supportedOutputTypes: string[];
  modelParameters: Record<string, any>;
}
