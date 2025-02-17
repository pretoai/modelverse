import { Pipe, PipeTransform } from '@angular/core';
import { NzUploadFile } from 'ng-zorro-antd/upload';

@Pipe({
  name: 'nzFileToDataUrl',
  standalone: true
})
export class NzFileToDataUrlPipe implements PipeTransform {
  transform(file: NzUploadFile | null): string {
    if (!file) {
      return '';
    }
    
    if (file.url) {
      return file.url;
    }
    
    if (file.thumbUrl) {
      return file.thumbUrl;
    }
    
    return '';
  }
}
