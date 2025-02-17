import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { ModelMetadata } from '../../models/playground.models';
import { NzUploadFile } from 'ng-zorro-antd/upload';

@Component({
  selector: 'app-input-panel',
  templateUrl: './input-panel.component.html',
  standalone: true,
  imports: [CommonModule, ...ZORRO_MODULES]
})
export class InputPanelComponent {
  @Input() model!: ModelMetadata;
  @Input() isLoading = false;
  @Output() runInference = new EventEmitter<any>();

  fileList: NzUploadFile[] = [];
  textInput = '';

  get supportedFormats(): string {
    return this.model?.supportedFormats?.join(',') || '';
  }

  onFileRemove(): void {
    this.fileList = [];
  }

  onRunClick(): void {
    if (this.model.inputType === 'text') {
      this.runInference.emit({ text: this.textInput });
    } else if (this.fileList.length > 0) {
      this.runInference.emit({ file: this.fileList[0] });
    }
  }
}
