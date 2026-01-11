export function formatPrice(value: number) {
  const partSize = 3;

  const sValue = String(value);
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

  return "$" + parts.join('.');
}
