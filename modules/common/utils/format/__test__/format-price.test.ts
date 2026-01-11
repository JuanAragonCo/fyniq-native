import { formatPrice } from "../format-price"

describe("format price", () => {
  it('formats single digit', () => {
    const result = formatPrice(1);
    expect(result).toBe('$1')
  })
  it('formats three digits', () => {
    const result = formatPrice(100);
    expect(result).toBe('$100')
  })
  it('formats six digits', () => {
    const result = formatPrice(100000);
    expect(result).toBe('$100.000')
  })
  it('formats four digits', () => {
    const result = formatPrice(1000);
    expect(result).toBe('$1.000')
  })
  it('formats multiple digits', () => {
    const result = formatPrice(23000432);
    expect(result).toBe('$23.000.432');
  })
  it('formats zero', () => {
    const result = formatPrice(0);
    expect(result).toBe('$0');
  })
})
