export interface PlaygroundResult {
  output: any;
  metrics: {
    inferenceTime: number;
    memoryUsage: number;
  };
  timestamp: string;
}
