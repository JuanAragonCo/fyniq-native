import { Data, ExtractEntity } from "./base";

export class ObjectEntity<O extends Record<string, unknown>, D extends Data> extends ExtractEntity<O, D> {

  constructor(key?: string, private readonly dto: O) {
    super(key)
  }

  transform = (data: unknown) => {
    const entries = Object.entries(this.dto).map(([key, entity]) => {

      if (entity instanceof ExtractEntity) {
        const value = entity.extract(data as any);
        const result = entity.normalize(value);
        return [key, result];
      } else {
        return [key, null];
      }


    });

    return Object.fromEntries(entries);
  }
  
  normalize(value: unknown): O {
    if (value && typeof value === 'object') {
      return this.transform(value);
    } else {
      throw new Error("Value cannot be normalized as it's not an object")
    }
  }

}
