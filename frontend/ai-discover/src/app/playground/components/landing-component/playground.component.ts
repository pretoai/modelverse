import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';
import { PlaygroundService } from '../../services/playground.service';
import { PlaygroundStateService } from '../../services/playground-state.service';
import {
  ModelMetadata,
  InferenceResult,
  TestHistoryItem,
} from '../../models/playground.models';
import { ModelSelectorComponent } from '../model-selector/model-selector.component';
import { InputPanelComponent } from '../input-panel/input-panel.component';
import { OutputPanelComponent } from '../output-panel/output-panel.component';
import { PerformanceMetricsComponent } from '../performance-metrics/performance-metrics.component';
import { HistoryPanelComponent } from '../history-panel/history-panel.component';
import { CommonModule } from '@angular/common';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';

@Component({
  selector: 'app-playground',
  templateUrl: './playground.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ModelSelectorComponent,
    InputPanelComponent,
    OutputPanelComponent,
    PerformanceMetricsComponent,
    HistoryPanelComponent,
    ...ZORRO_MODULES,
  ],
})
export class PlaygroundComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  selectedModel$: Observable<ModelMetadata | null>;
  inferenceResult$: Observable<InferenceResult | null>;
  isLoading$: Observable<boolean>;
  error$: Observable<string>;

  constructor(
    private route: ActivatedRoute,
    private playgroundService: PlaygroundService,
    private stateService: PlaygroundStateService
  ) {
    this.selectedModel$ = this.stateService.selectedModel$;
    this.inferenceResult$ = this.stateService.inferenceResult$;
    this.isLoading$ = this.stateService.isLoading$;
    this.error$ = this.stateService.error$.pipe(
      map((error: string | null) => error || '')
    );
  }

  ngOnInit(): void {
    // Check if we have a model ID in the URL
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const modelId = params['modelId'];
        if (modelId) {
          this.loadModelById(modelId);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    // Clear state when leaving the playground
    this.stateService.clearState();
  }

  private loadModelById(modelId: string): void {
    this.stateService.setLoading(true);
    this.playgroundService
      .getModelById(modelId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (model: ModelMetadata) => {
          this.stateService.setSelectedModel(model);
          this.stateService.setLoading(false);
        },
        error: (error: any) => {
          this.stateService.setError('Failed to load model: ' + error.message);
          this.stateService.setLoading(false);
        },
      });
  }

  onModelSelect(model: ModelMetadata): void {
    this.stateService.setSelectedModel(model);
    this.stateService.setError(null);
    this.stateService.setInferenceResult(null);
  }

  onRunInference(input: any): void {
    const model = this.stateService.getSelectedModel();
    if (!model) {
      this.stateService.setError('Please select a model first');
      return;
    }

    this.stateService.setLoading(true);
    this.stateService.setError(null);

    this.playgroundService
      .runInference(model.id, input)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result: InferenceResult) => {
          this.stateService.setInferenceResult(result);
          this.stateService.setLoading(false);
        },
        error: (error: any) => {
          this.stateService.setError('Inference failed: ' + error.message);
          this.stateService.setLoading(false);
        },
      });
  }

  onHistorySelect(historyItem: TestHistoryItem): void {
    const result: InferenceResult = {
      output: historyItem.output,
      metrics: historyItem.metrics,
    };
    this.stateService.setInferenceResult(result);
  }
}
