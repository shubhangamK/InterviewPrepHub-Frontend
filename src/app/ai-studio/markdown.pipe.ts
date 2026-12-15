import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

/** Renders AI markdown (code fences, lists). Output is bound via [innerHTML], which Angular sanitizes. */
@Pipe({ name: 'aiMarkdown' })
export class AiMarkdownPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return marked.parse(value, { async: false, breaks: true, gfm: true }) as string;
  }
}
