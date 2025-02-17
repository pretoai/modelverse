import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface ModelPreview {
  type: string;
  metadata: {
    framework?: string;
    layers?: number;
    parameters?: number;
    inputShape?: number[];
    outputShape?: number[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class ModelPreviewService {
  constructor(private http: HttpClient) {}

  async previewModel(file: File): Promise<ModelPreview> {
    const buffer = await file.arrayBuffer();
    const preview = await this.analyzeModelFile(buffer, file.name);
    return preview;
  }

  private async analyzeModelFile(
    buffer: ArrayBuffer,
    filename: string
  ): Promise<ModelPreview> {
    const ext = filename.split('.').pop()?.toLowerCase();
    
    switch (ext) {
      case 'h5':
        return this.analyzeH5Model(buffer);
      case 'pt':
        return this.analyzePyTorchModel(buffer);
      case 'onnx':
        return this.analyzeOnnxModel(buffer);
      default:
        throw new Error('Unsupported model format');
    }
  }

  private async analyzeH5Model(buffer: ArrayBuffer): Promise<ModelPreview> {
    // Basic H5 format analysis
    const view = new DataView(buffer);
    const lower = view.getUint32(0, false);
    const upper = view.getUint32(4, false);
    const signature = (upper * 4294967296) + lower;    
    if (signature === 0x894844470D0A1A0A) {
      return {
        type: 'keras-h5',
        metadata: {
          framework: 'Keras/TensorFlow'
        }
      };
    }
    
    throw new Error('Invalid H5 model format');
  }

  private async analyzePyTorchModel(buffer: ArrayBuffer): Promise<ModelPreview> {
    return {
      type: 'pytorch',
      metadata: {
        framework: 'PyTorch'
      }
    };
  }

  private async analyzeOnnxModel(buffer: ArrayBuffer): Promise<ModelPreview> {
    return {
      type: 'onnx',
      metadata: {
        framework: 'ONNX'
      }
    };
  }
}
