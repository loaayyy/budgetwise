import { Pipe, PipeTransform } from '@angular/core';

/**
 * Custom pipe: formats a number as Egyptian pounds.
 *   {{ 23150 | egp }}          → EGP 23,150
 *   {{ 650 | egp:'+' }}        → +EGP 650
 *   {{ 900 | egp:'-' }}        → −EGP 900
 */
@Pipe({ name: 'egp', standalone: false })
export class EgpPipe implements PipeTransform {
  transform(value: number | null | undefined, sign: '' | '+' | '-' | 'auto' = ''): string {
    const amount = Number(value) || 0;
    const text = 'EGP ' + Math.abs(amount).toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (sign === '+') return '+' + text;
    if (sign === '-') return '−' + text;
    if (sign === 'auto') return (amount < 0 ? '−' : amount > 0 ? '+' : '') + text;
    return amount < 0 ? '−' + text : text;
  }
}
