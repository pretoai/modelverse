import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import { MarkedOptions } from 'marked';

@Pipe({
  name: 'markdown',
  standalone: true
})
export class MarkdownPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {
    const options: MarkedOptions = {
      gfm: true,
      breaks: true
    };
    marked.setOptions(options);
  }

  transform(value: string | Promise<string> | null): SafeHtml {
    if (value === null || value === undefined) return '';
    
    if (value instanceof Promise) {
      // For Promise inputs, return empty string
      // Use an async pipe in the template instead
      return '';
    }

    // At this point, TypeScript knows value is a string
    const html = marked.parse(value);
    if (!html) return '';
    const htmlString = html.toString();
    return this.sanitizer.bypassSecurityTrustHtml(htmlString);
  }
}