// ProfilePage — Task 17.3
// Req: 1.1, 1.2, 4.1, 4.7

import React, { useState } from 'react'
import { ThemeSelector } from '../components/ThemeSelector'
import { DonateButton } from '../components/DonateButton'
import { usePasswordPolicy } from '../hooks/usePasswordPolicy'
import { generateUID, isValidUID } from '../utils/uidGenerator'
import type { ThemeName } from '../config/tamagui.config'
import type { APIClient } from '../utils/apiClient'
import type { SecurityLevel } from '../types'

interface ProfilePageProps {
  userId: string
  isGuest: boolean
  currentTheme: ThemeName
  onThemeChange: (theme: ThemeName) => void
  apiClient: APIClient
  onRegisterSuccess?: () => void
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  userId,
  isGuest,
  currentTheme,
  onThemeChange,
  apiClient,
  onRegisterSuccess,
}) => {
  const [uid, setUID] = useState('')
  const [password, setPassword] = useState('')
  const { securityLevel, setSecurityLevel, validatePassword, getRequirements } = usePasswordPolicy()
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  const handleAutoGenerateUID = () => {
    setUID(generateUID())
  }

  const handleRegister = async () => {
    const errors: string[] = []
    if (!isValidUID(uid.toUpperCase())) {
      errors.push('UIDは6〜20文字の英大文字・数字である必要があります')
    }
    const pwValidation = validatePassword(password, securityLevel)
    errors.push(...pwValidation.errors.filter((_, i) => i % 2 === 0)) // English messages only

    if (errors.length > 0) {
      setFormErrors(errors)
      return
    }

    setFormErrors([])
    setIsSubmitting(true)
    try {
      await apiClient.register(uid.toUpperCase(), password, securityLevel as SecurityLevel)
      setSuccessMsg('登録が完了しました / Registration successful')
      onRegisterSuccess?.()
    } catch (err: any) {
      setFormErrors([err.message ?? '登録に失敗しました'])
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '16px 12px' }}>
      <h2 style={{ fontSize: 20, marginBottom: 20 }}>プロフィール / Profile</h2>

      {/* Theme selector — Req: 1.1, 1.2 */}
      <section style={{ marginBottom: 28 }}>
        <ThemeSelector currentTheme={currentTheme} onSelect={onThemeChange} />
      </section>

      {/* Donation button — Req: 9.5 */}
      <section style={{ marginBottom: 24 }}>
        <DonateButton />
      </section>

      {/* User ID display */}
      <section style={{ marginBottom: 20 }}>
        <p style={{ fontWeight: 'bold', marginBottom: 4 }}>ユーザーID / User ID</p>
        <p style={{ fontFamily: 'monospace', background: '#f5f5f5', padding: '8px 12px', borderRadius: 4 }}>
          {userId}
        </p>
        {isGuest && (
          <p style={{ fontSize: 12, color: '#F59E0B', marginTop: 4 }}>
            ※ ゲストユーザーです / You are a guest user
          </p>
        )}
      </section>

      {/* Registration form for guest users */}
      {isGuest && (
        <section>
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>アカウント登録 / Register Account</h3>

          {/* UID input — Req: 3.1, 3.2 */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>
              UID (6〜20文字の英数字)
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={uid}
                onChange={e => setUID(e.target.value.toUpperCase())}
                placeholder="YOUR_UID"
                maxLength={20}
                style={{ flex: 1, padding: '8px 10px', border: '1px solid #ddd', borderRadius: 4 }}
              />
              <button
                onClick={handleAutoGenerateUID}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #4A90E2',
                  color: '#4A90E2',
                  background: '#fff',
                  borderRadius: 4,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  fontSize: 13,
                }}
              >
                自動生成 / Auto
              </button>
            </div>
          </div>

          {/* Security level — Req: 4.1 */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>
              セキュリティレベル / Security Level
            </label>
            <select
              value={securityLevel}
              onChange={e => setSecurityLevel(e.target.value as 'lv1' | 'lv2' | 'lv3')}
              style={{ width: '100%', padding: '8px 10px', border: '1px solid #ddd', borderRadius: 4 }}
            >
              <option value="lv1">Lv.1 — 4桁数字 / 4 numeric digits</option>
              <option value="lv2">Lv.2 — 6文字英数字 / 6 alphanumeric</option>
              <option value="lv3">Lv.3 — 8文字以上+記号 / 8+ chars with symbol</option>
            </select>
            <p style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
              {getRequirements(securityLevel)}
            </p>
          </div>

          {/* Password input */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>
              パスワード / Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', border: '1px solid #ddd', borderRadius: 4, boxSizing: 'border-box' }}
            />
          </div>

          {formErrors.map((e, i) => (
            <p key={i} style={{ color: '#EF4444', fontSize: 13, marginBottom: 4 }}>{e}</p>
          ))}
          {successMsg && <p style={{ color: '#22C55E', fontSize: 13, marginBottom: 8 }}>{successMsg}</p>}

          <button
            onClick={handleRegister}
            disabled={isSubmitting}
            style={{
              width: '100%',
              padding: 12,
              background: '#4A90E2',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontWeight: 'bold',
              fontSize: 15,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting ? 0.7 : 1,
            }}
          >
            {isSubmitting ? '登録中...' : '登録する / Register'}
          </button>
        </section>
      )}
    </div>
  )
}
