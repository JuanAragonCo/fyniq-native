import { ArrayEntity, BooleanEntity, Data, ExtractEntity, NumberEntity, StringEntity, TransformDTO } from './entities';
import { ObjectEntity } from './entities/object';

const transformer = {
  object: <D extends Data>(dto: TransformDTO<D>, key?: string) => {
    const objectEntity = new ObjectEntity(key, dto);
    return objectEntity;
  },

  string: (key?: string) => {
    const entity = new StringEntity(key);
    return entity;
  },

  boolean: (key?: string) => {
    const entity = new BooleanEntity(key);
    return entity;
  },

  array: <T, D extends Data>(key?: string, e?: ExtractEntity<T, D>) => {
    const entity = new ArrayEntity(key, e);
    return entity;
  },

  number: (key?: string) => {
    const entity = new NumberEntity(key);
    return entity;
  },
};

export { transformer as t, Data };
