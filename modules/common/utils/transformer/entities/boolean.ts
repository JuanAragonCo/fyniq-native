import { Data, ExtractEntity } from './base';

export class BooleanEntity<D extends Data> extends ExtractEntity<boolean, D> {
  normalize(value: unknown): boolean {
    if (typeof value === 'string' && value !== '') {
      const nValue = value.toLowerCase().trim();
      return nValue !== 'false';
    }
    return Boolean(value);
  }
}
