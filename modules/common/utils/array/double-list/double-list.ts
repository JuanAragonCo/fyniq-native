type DoubleTuple<T> = [T] | [T, T]
export function doubleList<T>(list: T[]): DoubleTuple<T>[] {
  if (!list.length) return [];
  const result : DoubleTuple<T>[] = [];
  let buffer: T[] = []
  for (const item of list) {
    if (buffer.length === 2) {
      result.push(buffer as DoubleTuple<T>)
      buffer = []
    }
    buffer.push(item);
  }
  result.push(buffer as DoubleTuple<T>)
  return result;
}
