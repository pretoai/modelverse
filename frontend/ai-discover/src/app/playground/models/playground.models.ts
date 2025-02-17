export interface ModelMetadata {
  id: string;
  name: string;
  description: string;
  version: string;
  inputType: 'text' | 'image' | 'audio';
  outputType: 'text' | 'image' | 'audio' | 'structured';
  maxInputSize?: number;
  supportedFormats?: string[];
}

export interface TokenUsage {
  prompt: number;
  completion: number;
  total: number;
}

export interface ResourceUsage {
  cpu: number;
  memory: number;
}

export interface PerformanceMetrics {
  latencyMs: number;
  tokenUsage?: TokenUsage;
  confidenceScore?: number;
  resourceUsage?: ResourceUsage;
}

export interface InferenceResult {
  output: any;
  metrics: PerformanceMetrics;
}

export interface TestHistoryItem {
  id: string;
  modelId: string;
  timestamp: string;
  input: any;
  output: any;
  metrics: PerformanceMetrics;
}

// State Interfaces
export interface PlaygroundState {
  selectedModel: ModelMetadata | null;
  inferenceResult: InferenceResult | null;
  history: TestHistoryItem[];
  isLoading: boolean;
  error: string | null;
}

export interface PlaygroundStateUpdate {
  selectedModel?: ModelMetadata | null;
  inferenceResult?: InferenceResult | null;
  history?: TestHistoryItem[];
  isLoading?: boolean;
  error?: string | null;
}
