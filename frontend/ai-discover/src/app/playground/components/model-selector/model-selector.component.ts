import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { PlaygroundService } from '../../services/playground.service';
import { ModelMetadata } from '../../models/playground.models';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-model-selector',
  templateUrl: './model-selector.component.html',
  standalone: true,
  imports: [CommonModule, ZORRO_MODULES]
})
export class ModelSelectorComponent implements OnInit {
  @Output() modelSelect = new EventEmitter<ModelMetadata>();

  models: ModelMetadata[] = [];
  selectedModelId: string | null = null;
  isLoading = false;

  constructor(private playgroundService: PlaygroundService) {}

  ngOnInit(): void {
    this.loadModels();
  }

  private loadModels(): void {
    this.isLoading = true;
    this.playgroundService.getAvailableModels().subscribe({
      next: (models) => {
        this.models = models;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading models:', error);
        this.isLoading = false;
      }
    });
  }

  onModelSelect(modelId: any): void {
    if (!modelId) return;
    
    const selectedModel = this.models.find(m => m.id === modelId);
    if (selectedModel) {
      this.selectedModelId = modelId;
      this.modelSelect.emit(selectedModel);
    }
  }

  getSelectedModel(): ModelMetadata | undefined {
    return this.models.find(m => m.id === this.selectedModelId);
  }

  hasSelectedModel(): boolean {
    return !!this.selectedModelId && !!this.getSelectedModel();
  }
}
