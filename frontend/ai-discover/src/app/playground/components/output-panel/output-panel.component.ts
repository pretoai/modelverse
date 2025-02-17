import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { ModelMetadata, InferenceResult } from '../../models/playground.models';

@Component({
  selector: 'app-output-panel',
  templateUrl: './output-panel.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ...ZORRO_MODULES
  ]
})
export class OutputPanelComponent {
  @Input() model: ModelMetadata | null = null;
  @Input() result: InferenceResult | null = null;

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      // You might want to show a notification here
    });
  }

  downloadOutput(): void {
    if (!this.result?.output) return;

    const element = document.createElement('a');
    let url: string;
    let filename: string;

    switch (this.model?.outputType) {
      case 'image':
        url = this.result.output;
        filename = 'generated-image.png';
        break;
      case 'audio':
        url = this.result.output;
        filename = 'generated-audio.mp3';
        break;
      case 'text':
      default:
        const blob = new Blob([this.result.output], { type: 'text/plain' });
        url = URL.createObjectURL(blob);
        filename = 'output.txt';
    }

    element.href = url;
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    if (this.model?.outputType === 'text') {
      URL.revokeObjectURL(url);
    }
  }
}
