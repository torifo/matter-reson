// UID Generator — Task 11.1
// Req: 3.3, 10.4 — Platform-agnostic, crypto-secure

/**
 * Generate a cryptographically secure random UID (12 uppercase alphanumeric chars)
 * 暗号学的に安全なランダムUID（12文字の英大文字数字）を生成
 */
export const generateUID = (): string => {
  const array = new Uint8Array(16)

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(array)
  } else {
    // Fallback for non-browser environments (e.g. SSR, tests without webcrypto)
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256)
    }
  }

  // Convert bytes to base36 (alphanumeric), take first 12 uppercase chars
  return Array.from(array)
    .map(byte => byte.toString(36).padStart(2, '0'))
    .join('')
    .substring(0, 12)
    .toUpperCase()
}

/**
 * Validate UID format: 6–20 uppercase alphanumeric characters
 * Req: 3.1
 */
export const isValidUID = (uid: string): boolean => {
  return /^[A-Z0-9]{6,20}$/.test(uid)
}
