export interface PerformanceMetric {
  id: number;
  metric_name: string;
  metric_value: number;
  dataset_name: string;
  evaluation_date: string;
  details: {
    dataset_size: number;
    evaluation_method: string;
  };
}
