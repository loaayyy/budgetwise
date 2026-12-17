import { Pipe, PipeTransform } from '@angular/core';

/** Custom pipe: "2026-12" → "December 2026" */
@Pipe({ name: 'monthLabel', standalone: false })
export class MonthLabelPipe implements PipeTransform {
  transform(month: string | null | undefined): string {
    if (!month) return '';
    const [y, m] = month.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }
}
