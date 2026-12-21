import '@testing-library/jest-dom/vitest'

const values = new Map()
const memoryStorage = {
  clear: () => values.clear(),
  getItem: (key) => values.get(String(key)) ?? null,
  key: (index) => [...values.keys()][index] ?? null,
  removeItem: (key) => values.delete(String(key)),
  setItem: (key, value) => values.set(String(key), String(value)),
  get length() { return values.size },
}
for (const target of [globalThis.window, globalThis]) {
  Object.defineProperty(target, 'localStorage', {
    configurable: true,
    value: memoryStorage,
  })
}
