import { doubleList } from "./double-list"

describe('Double list', () => {
  it('returns an empty list when empty', () => {
    const result = doubleList([]);
    expect(result).toStrictEqual([])
  })
  it('returns incomplete items when 3 items', () => {
    const result = doubleList([1, 2, 3]);
    expect(result).toStrictEqual([
      [1, 2],
      [3]
    ])
  })
  it('returns two items when available', () => {
    const result = doubleList([1, 2]);
    expect(result).toStrictEqual([
      [1, 2]
    ])
  })
  it('returns one items when not available', () => {
    const result = doubleList([1]);
    expect(result).toStrictEqual([
      [1]
    ])
  })
})
