import { Data, ExtractEntity } from './base';

export class NumberEntity<D extends Data> extends ExtractEntity<number, D> {
  normalize(value: unknown): number {
    if (value === undefined || value === null) return NaN;
    return Number(value);
  }
}
