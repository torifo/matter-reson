// usePasswordPolicy Hook — Task 11.2
// Req: 4.1-4.9, 10.4 — Platform-agnostic

import { useState, useCallback } from 'react'

export type SecurityLevel = 'lv1' | 'lv2' | 'lv3'

export interface PasswordValidation {
  isValid: boolean
  errors: string[]
  securityLevel: SecurityLevel
}

export interface UsePasswordPolicyReturn {
  validatePassword: (password: string, level: SecurityLevel) => PasswordValidation
  securityLevel: SecurityLevel
  setSecurityLevel: (level: SecurityLevel) => void
  getRequirements: (level: SecurityLevel) => string
}

/**
 * Custom hook for password policy validation
 * カスタムフックでパスワードポリシー検証
 *
 * Platform-agnostic — works on React Native Web and React Native
 */
export const usePasswordPolicy = (): UsePasswordPolicyReturn => {
  const [securityLevel, setSecurityLevel] = useState<SecurityLevel>('lv2')

  const validatePassword = useCallback(
    (password: string, level: SecurityLevel): PasswordValidation => {
      const errors: string[] = []

      switch (level) {
        case 'lv1':
          // Exactly 4 numeric digits / 正確に4桁の数字 — Req: 4.2
          if (!/^\d{4}$/.test(password)) {
            errors.push('Password must be exactly 4 numeric digits')
            errors.push('パスワードは正確に4桁の数字である必要があります')
          }
          break

        case 'lv2':
          // Exactly 6 alphanumeric characters / 正確に6文字の英数字 — Req: 4.3
          if (!/^[a-zA-Z0-9]{6}$/.test(password)) {
            errors.push('Password must be exactly 6 alphanumeric characters')
            errors.push('パスワードは正確に6文字の英数字である必要があります')
          }
          break

        case 'lv3':
          // At least 8 characters including symbols / 記号を含む少なくとも8文字 — Req: 4.4
          if (password.length < 8) {
            errors.push('Password must be at least 8 characters')
            errors.push('パスワードは少なくとも8文字である必要があります')
          }
          if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push('Password must include at least one symbol')
            errors.push('パスワードは少なくとも1つの記号を含む必要があります')
          }
          break
      }

      return {
        isValid: errors.length === 0,
        errors,
        securityLevel: level,
      }
    },
    [],
  )

  const getRequirements = useCallback((level: SecurityLevel): string => {
    switch (level) {
      case 'lv1':
        return 'Exactly 4 numeric digits / 正確に4桁の数字'
      case 'lv2':
        return 'Exactly 6 alphanumeric characters / 正確に6文字の英数字'
      case 'lv3':
        return 'At least 8 characters including symbols / 記号を含む少なくとも8文字'
    }
  }, [])

  return {
    validatePassword,
    securityLevel,
    setSecurityLevel,
    getRequirements,
  }
}
