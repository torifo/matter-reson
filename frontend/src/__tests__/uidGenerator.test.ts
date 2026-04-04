// Property 6: UID Generation Uniqueness
// Validates: Req 3.3

import { describe, it, expect } from 'vitest'
import { generateUID, isValidUID } from '../utils/uidGenerator'

describe('Property 6: UID Generation Uniqueness', () => {
  it('generates UIDs that are 12 characters long', () => {
    const uid = generateUID()
    expect(uid).toHaveLength(12)
  })

  it('generates uppercase alphanumeric UIDs', () => {
    const uid = generateUID()
    expect(uid).toMatch(/^[A-Z0-9]{12}$/)
  })

  it('generates unique UIDs across 1000 calls', () => {
    const uids = new Set<string>()
    for (let i = 0; i < 1000; i++) {
      uids.add(generateUID())
    }
    // All 1000 should be unique (collision probability is astronomically low)
    expect(uids.size).toBe(1000)
  })

  it('generated UIDs always pass isValidUID', () => {
    for (let i = 0; i < 100; i++) {
      const uid = generateUID()
      expect(isValidUID(uid)).toBe(true)
    }
  })
})

describe('isValidUID', () => {
  it('accepts valid 6-20 character uppercase alphanumeric UIDs', () => {
    expect(isValidUID('ABCDEF')).toBe(true)          // 6 chars
    expect(isValidUID('ABC123DEF456')).toBe(true)    // 12 chars
    expect(isValidUID('ABCDEFGHIJ1234567890')).toBe(true) // 20 chars
  })

  it('rejects UIDs shorter than 6 characters', () => {
    expect(isValidUID('ABCDE')).toBe(false)
    expect(isValidUID('')).toBe(false)
  })

  it('rejects UIDs longer than 20 characters', () => {
    expect(isValidUID('ABCDEFGHIJ12345678901')).toBe(false)
  })

  it('rejects UIDs with lowercase letters', () => {
    expect(isValidUID('abcdef')).toBe(false)
  })

  it('rejects UIDs with special characters', () => {
    expect(isValidUID('ABC!EF')).toBe(false)
    expect(isValidUID('ABC DEF')).toBe(false)
  })
})
