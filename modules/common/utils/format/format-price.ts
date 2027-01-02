export function formatPrice(value: number) {
  const partSize = 3;

  const [sValue, fraction] = String(value).split('.');
  const leftParts = Math.ceil(sValue.length / partSize) - 1;
  const parts = [];
  const len = sValue.length;

  const firstSize = len % partSize || 3;

  parts.push(sValue.slice(0, firstSize))


  for (let i = 0; i < leftParts; i++) {
    const start = i * partSize + firstSize;
    const end = start + partSize;
    parts.push(sValue.slice(start, end))
  }

  return "$" + parts.join('.') + (fraction ? ',' + fraction.padEnd(2, '0') : '');
}

export const PRICE_REGEX = /^\$[\d\.]+(?:,\d+)?$/

export class InvalidPriceError extends Error {
  constructor() {
    super('Invalid price error')
  }
}

export function numberFromPrice(value: string) {
  if (!PRICE_REGEX.test(value)) throw new InvalidPriceError();
  const onlyNumbers = value.slice(1).replace(/\./g, '').replace(',', '.')
  return Number(onlyNumbers)
}
