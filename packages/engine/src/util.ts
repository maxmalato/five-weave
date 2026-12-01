/** Elemento de uma lista que sabidamente existe; lança erro se o índice estiver fora. */
export function at<T>(items: readonly T[], index: number): T {
  const value = items[index]
  if (value === undefined) throw new RangeError(`Índice fora da lista: ${String(index)}`)
  return value
}
