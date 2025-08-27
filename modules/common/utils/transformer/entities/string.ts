import { Data, ExtractEntity } from './base';

export class StringEntity<D extends Data> extends ExtractEntity<string, D> {
  normalize(value: unknown): string {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }
}
