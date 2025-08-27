export type Data = Record<string, unknown>;
export type TransformDTO<D extends Data> = Record<string, ExtractEntity<unknown, D>>;
export abstract class Entity<T> {
  constructor(protected readonly key?: string) {}

  abstract normalize(value: unknown): T;
}

export class ExtractEntity<T, D extends Data> extends Entity<T> {
  static KEY_SEPARATOR = '.';

  extract(data: D) {
    if (this.key === undefined || this.key === null || this.key === '') return data;
    const keys = this.key.split(ExtractEntity.KEY_SEPARATOR);

    let obj: unknown = data;
    let i = 0;
    let key = keys[i];
    while (typeof obj === 'object' && obj && key) {
      obj = obj[key as keyof typeof obj];
      ++i;
      key = keys[i];
    }
    return obj;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Unimplemented
  normalize(_value: unknown): T {
    throw new Error('Unimplemented');
  }
}
