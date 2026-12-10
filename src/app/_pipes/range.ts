import {Pipe, PipeTransform} from '@angular/core';
import {Range} from '../_interfaces/specs';

const formats = new Map<number, Intl.NumberFormat>();
const format = (value: number, digits: number) => {
  if (!formats.has(digits)) formats.set(digits, new Intl.NumberFormat('fr-FR', {maximumFractionDigits: digits}));
  return formats.get(digits)!.format(value);
};

/** Affiche un intervalle : « 90 – 145 ch », ou « 90 ch » si min = max, ou « — » si absent. */
@Pipe({name: 'range'})
export class RangePipe implements PipeTransform {
  transform(range: Range | null | undefined, unit = '', digits = 0): string {
    if (!range) return '—';
    const [min, max] = range;
    const text = min === max ? format(min, digits) : `${format(min, digits)} – ${format(max, digits)}`;
    return unit ? `${text} ${unit}` : text;
  }
}
