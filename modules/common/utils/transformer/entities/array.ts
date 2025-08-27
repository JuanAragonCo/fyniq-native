import { Data, ExtractEntity } from './base';

export class ArrayEntity<T, D extends Data> extends ExtractEntity<T[], D> {
  constructor(
    key?: string,
    private readonly entity?: ExtractEntity<T, D>
  ) {
    super(key);
  }

  normalize(value: unknown): T[] {
    if (Array.isArray(value)) {
      return value.map((item) => {
        if (this.entity) {
          const value = this.entity.extract(item);
          return this.entity.normalize(value);
        } else {
          return item as T;
        }
      });
    } else {
      return [value] as T[];
    }
  }

  transform(value: unknown) {
    return this.normalize(value);
  }
}
