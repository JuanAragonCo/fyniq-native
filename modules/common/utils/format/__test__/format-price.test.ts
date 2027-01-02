import { describe, expect, it } from "@jest/globals";
import { formatPrice, InvalidPriceError, numberFromPrice } from "../format-price"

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

  it('preserves fractional Wallet amounts', () => {
    expect(formatPrice(1234.5)).toBe('$1.234,50');
    expect(numberFromPrice('$1.234,50')).toBe(1234.5);
  })

  describe('Number from price', () => {

    it('returns value from price', () => {
      expect(numberFromPrice('$5.000')).toBe(5000)
    })

    it('throws an error when it\'s not a valid price', () => {
      expect(() => {
        numberFromPrice('test')
      }).toThrow(InvalidPriceError)
    })

  })
})
