/**
 * Complementos mínimos para navegadores de Smart TV antigos (spec, seção 2). O build já
 * converte a sintaxe para ES2017, mas o runtime do Svelte e o nosso código usam algumas
 * funções mais novas. Aqui elas são criadas só quando faltam (nunca substituem a nativa).
 * Base: Chromium 63 ou mais novo (TVs de 2019 em diante, a confirmar na TV real).
 * A checagem `scripts/check-tv-js.mjs` impede o uso de funções ainda mais novas.
 */

type Loose = Record<string, unknown>

function define(target: object, name: string, value: unknown): void {
  if (name in target) return
  Object.defineProperty(target, name, { value, writable: true, configurable: true })
}

// globalThis (Chromium 71)
if (typeof globalThis === 'undefined') {
  ;(window as unknown as Loose)['globalThis'] = window
}

// queueMicrotask (Chromium 71)
define(window, 'queueMicrotask', (callback: () => void) => {
  Promise.resolve()
    .then(callback)
    .catch((error: unknown) =>
      setTimeout(() => {
        throw error
      }),
    )
})

// String.prototype.replaceAll (Chromium 85)
define(
  String.prototype,
  'replaceAll',
  function (this: string, search: string | RegExp, replacement: string): string {
    if (search instanceof RegExp) return this.replace(search, replacement)
    return this.split(search).join(replacement)
  },
)

// Object.fromEntries (Chromium 73)
define(Object, 'fromEntries', (entries: Iterable<readonly [PropertyKey, unknown]>) => {
  const result: Record<PropertyKey, unknown> = {}
  for (const [key, value] of entries) result[key] = value
  return result
})

// Array.prototype.flat e flatMap (Chromium 69)
define(Array.prototype, 'flat', function (this: unknown[], depth = 1): unknown[] {
  const out: unknown[] = []
  for (const item of this) {
    if (Array.isArray(item) && depth > 0) out.push(...(item as unknown[]).flat(depth - 1))
    else out.push(item)
  }
  return out
})
define(
  Array.prototype,
  'flatMap',
  function (
    this: unknown[],
    callback: (value: unknown, index: number, array: unknown[]) => unknown,
  ): unknown[] {
    return this.map(callback).flat(1)
  },
)
