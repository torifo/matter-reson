// Validation utilities — Task 11.5
// Req: 3.1, 3.6, 7.1, 10.1, 10.2

import type { ValidationError, SecurityLevel } from '../types'

// ============================================================
// Password policy — extracted from usePasswordPolicy for testability
// Req: 4.2, 4.3, 4.4, 4.6
// Property 8, 9, 10, 11
// ============================================================

export interface PasswordValidationResult {
  isValid: boolean
  errors: string[] // alternating English / Japanese pairs
}

/**
 * Validate a password against the given security level.
 * Returns errors as alternating English/Japanese pairs.
 * Req: 4.2 (lv1), 4.3 (lv2), 4.4 (lv3), 4.6 (error messages)
 */
export function validatePasswordForLevel(
  password: string,
  level: SecurityLevel,
): PasswordValidationResult {
  const errors: string[] = []

  switch (level) {
    case 'lv1':
      if (!/^\d{4}$/.test(password)) {
        errors.push('Password must be exactly 4 numeric digits')
        errors.push('パスワードは正確に4桁の数字である必要があります')
      }
      break
    case 'lv2':
      if (!/^[a-zA-Z0-9]{6}$/.test(password)) {
        errors.push('Password must be exactly 6 alphanumeric characters')
        errors.push('パスワードは正確に6文字の英数字である必要があります')
      }
      break
    case 'lv3':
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

  return { isValid: errors.length === 0, errors }
}

/**
 * Validate post content
 * 投稿コンテンツを検証
 */
export const validatePostContent = (content: string): ValidationError[] => {
  const errors: ValidationError[] = []

  if (!content || content.trim().length === 0) {
    errors.push({
      field: 'content',
      messageEn: 'Content is required',
      messageJa: 'コンテンツは必須です',
    })
  }

  if (content.trim().length > 1000) {
    errors.push({
      field: 'content',
      messageEn: 'Content must be 1000 characters or fewer',
      messageJa: 'コンテンツは1000文字以内である必要があります',
    })
  }

  return errors
}

/**
 * Validate UID format
 * UID形式を検証
 */
export const validateUID = (uid: string): ValidationError[] => {
  const errors: ValidationError[] = []

  if (!uid || uid.trim().length === 0) {
    errors.push({
      field: 'uid',
      messageEn: 'UID is required',
      messageJa: 'UIDは必須です',
    })
    return errors
  }

  if (!/^[A-Z0-9]{6,20}$/.test(uid.toUpperCase())) {
    errors.push({
      field: 'uid',
      messageEn: 'UID must be 6–20 uppercase alphanumeric characters',
      messageJa: 'UIDは6〜20文字の英大文字・数字である必要があります',
    })
  }

  return errors
}
