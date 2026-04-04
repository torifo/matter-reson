// Property 8: Password Policy Level 1 Validation — Req 4.2
// Property 9: Password Policy Level 2 Validation — Req 4.3
// Property 10: Password Policy Level 3 Validation — Req 4.4
// Property 11: Password Validation Error Messages — Req 4.6

import { describe, it, expect } from 'vitest'
import { validatePasswordForLevel } from '../utils/validators'

describe('Property 8: Password Policy Level 1 (Lv.1 — 4 numeric digits)', () => {
  it('accepts exactly 4 numeric digits', () => {
    expect(validatePasswordForLevel('1234', 'lv1').isValid).toBe(true)
    expect(validatePasswordForLevel('0000', 'lv1').isValid).toBe(true)
    expect(validatePasswordForLevel('9999', 'lv1').isValid).toBe(true)
  })

  it('rejects fewer than 4 digits', () => {
    expect(validatePasswordForLevel('123', 'lv1').isValid).toBe(false)
    expect(validatePasswordForLevel('', 'lv1').isValid).toBe(false)
  })

  it('rejects more than 4 digits', () => {
    expect(validatePasswordForLevel('12345', 'lv1').isValid).toBe(false)
  })

  it('rejects non-numeric characters', () => {
    expect(validatePasswordForLevel('123a', 'lv1').isValid).toBe(false)
    expect(validatePasswordForLevel('abcd', 'lv1').isValid).toBe(false)
  })
})

describe('Property 9: Password Policy Level 2 (Lv.2 — 6 alphanumeric)', () => {
  it('accepts exactly 6 alphanumeric characters', () => {
    expect(validatePasswordForLevel('abc123', 'lv2').isValid).toBe(true)
    expect(validatePasswordForLevel('ABCDEF', 'lv2').isValid).toBe(true)
    expect(validatePasswordForLevel('123456', 'lv2').isValid).toBe(true)
  })

  it('rejects fewer than 6 characters', () => {
    expect(validatePasswordForLevel('abc12', 'lv2').isValid).toBe(false)
  })

  it('rejects more than 6 characters', () => {
    expect(validatePasswordForLevel('abc1234', 'lv2').isValid).toBe(false)
  })

  it('rejects special characters', () => {
    expect(validatePasswordForLevel('abc!23', 'lv2').isValid).toBe(false)
  })
})

describe('Property 10: Password Policy Level 3 (Lv.3 — 8+ chars with symbol)', () => {
  it('accepts 8+ characters including a symbol', () => {
    expect(validatePasswordForLevel('password!', 'lv3').isValid).toBe(true)
    expect(validatePasswordForLevel('P@ssw0rd', 'lv3').isValid).toBe(true)
    expect(validatePasswordForLevel('abcdefg!', 'lv3').isValid).toBe(true)
  })

  it('rejects passwords shorter than 8 characters', () => {
    expect(validatePasswordForLevel('abc!', 'lv3').isValid).toBe(false)
    expect(validatePasswordForLevel('ab!', 'lv3').isValid).toBe(false)
  })

  it('rejects passwords without symbols', () => {
    expect(validatePasswordForLevel('password', 'lv3').isValid).toBe(false)
    expect(validatePasswordForLevel('12345678', 'lv3').isValid).toBe(false)
  })

  it('accepts various symbol types', () => {
    const symbols = ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '-', '_', '+', '=']
    for (const sym of symbols) {
      const pw = `abcdefg${sym}`
      expect(validatePasswordForLevel(pw, 'lv3').isValid).toBe(true)
    }
  })
})

describe('Property 11: Password Validation Error Messages', () => {
  it('returns both English and Japanese error messages', () => {
    const result = validatePasswordForLevel('bad', 'lv1')
    expect(result.isValid).toBe(false)
    // errors should have both English and Japanese messages
    const hasEnglish = result.errors.some(e => /[A-Z]/.test(e))
    const hasJapanese = result.errors.some(e => /[\u3000-\u9fff]/.test(e))
    expect(hasEnglish).toBe(true)
    expect(hasJapanese).toBe(true)
  })

  it('returns no errors for valid passwords', () => {
    expect(validatePasswordForLevel('1234', 'lv1').errors).toHaveLength(0)
    expect(validatePasswordForLevel('abc123', 'lv2').errors).toHaveLength(0)
    expect(validatePasswordForLevel('password!', 'lv3').errors).toHaveLength(0)
  })
})
