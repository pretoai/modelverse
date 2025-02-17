import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  PlaygroundState,
  PlaygroundStateUpdate,
  ModelMetadata,
  InferenceResult,
  TestHistoryItem,
} from '../models/playground.models';

const initialState: PlaygroundState = {
  selectedModel: null,
  inferenceResult: null,
  history: [],
  isLoading: false,
  error: null,
};

@Injectable({
  providedIn: 'root',
})
export class PlaygroundStateService {
  private state = new BehaviorSubject<PlaygroundState>(initialState);

  // Selectors
  selectedModel$ = this.state.pipe(map((state) => state.selectedModel));
  inferenceResult$ = this.state.pipe(map((state) => state.inferenceResult));
  history$ = this.state.pipe(map((state) => state.history));
  isLoading$ = this.state.pipe(map((state) => state.isLoading));
  error$ = this.state.pipe(map((state) => state.error));

  // Get the current state snapshot
  get currentState(): PlaygroundState {
    return this.state.value;
  }

  // Update state
  updateState(update: PlaygroundStateUpdate): void {
    this.state.next({
      ...this.state.value,
      ...update,
    });
  }

  // Clear state
  clearState(): void {
    this.state.next(initialState);
  }

  // Model actions
  setSelectedModel(model: ModelMetadata | null): void {
    this.updateState({
      selectedModel: model,
      inferenceResult: null,
      error: null,
    });
  }

  // Inference actions
  setInferenceResult(result: InferenceResult | null): void {
    this.updateState({
      inferenceResult: result,
      isLoading: false,
      error: null,
    });
  }

  // History actions
  updateHistory(history: TestHistoryItem[]): void {
    this.updateState({ history });
  }

  addHistoryItem(item: TestHistoryItem): void {
    this.updateState({
      history: [item, ...this.state.value.history],
    });
  }

  removeHistoryItem(id: string): void {
    this.updateState({
      history: this.state.value.history.filter((item) => item.id !== id),
    });
  }

  // Loading state
  setLoading(isLoading: boolean): void {
    this.updateState({ isLoading });
  }

  // Error handling
  setError(error: string | null): void {
    this.updateState({
      error,
      isLoading: false,
    });
  }

  getSelectedModel(): ModelMetadata | null {
    return this.state.value.selectedModel;
  }
}
