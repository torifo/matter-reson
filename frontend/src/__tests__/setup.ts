// vitest global setup
import { vi } from 'vitest'

// jsdom doesn't implement crypto.getRandomValues — polyfill for tests
Object.defineProperty(globalThis, 'crypto', {
  value: {
    getRandomValues: (arr: Uint8Array) => {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256)
      return arr
    },
  },
})
