// LocationPicker Component — Task 14.2
// Req: 6.1, 6.4, 6.5, 6.7, 10.5

import React, { useState } from 'react'
import type { PostCategory, LocationDetailLevel } from '../types'

interface LocationPickerProps {
  category: PostCategory
  onLocationChange: (location: {
    detailLevel: LocationDetailLevel
    storeName?: string
  } | null) => void
  onCaptureLocation: () => Promise<void>
  jisCode: string | null
  isLoading: boolean
  error: string | null
}

/**
 * UI for location selection with category-aware options
 * カテゴリに応じた位置選択UI
 * Req: 6.1, 6.4, 6.5, 6.7, 6.8
 */
export const LocationPicker: React.FC<LocationPickerProps> = ({
  category,
  onLocationChange,
  onCaptureLocation,
  jisCode,
  isLoading,
  error,
}) => {
  const [useLocation, setUseLocation] = useState(false)
  const [detailLevel, setDetailLevel] = useState<LocationDetailLevel>('municipality')
  const [storeName, setStoreName] = useState('')

  const handleToggle = async (enabled: boolean) => {
    setUseLocation(enabled)
    if (enabled) {
      await onCaptureLocation()
      onLocationChange({ detailLevel, storeName: storeName || undefined })
    } else {
      onLocationChange(null)
    }
  }

  const handleDetailLevelChange = (level: LocationDetailLevel) => {
    setDetailLevel(level)
    if (useLocation) {
      onLocationChange({ detailLevel: level, storeName: storeName || undefined })
    }
  }

  const handleStoreNameChange = (name: string) => {
    setStoreName(name)
    if (useLocation) {
      onLocationChange({ detailLevel, storeName: name || undefined })
    }
  }

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <input
          type="checkbox"
          checked={useLocation}
          onChange={e => handleToggle(e.target.checked)}
        />
        <span>位置情報を追加 / Add location</span>
      </label>

      {useLocation && (
        <div style={{ marginLeft: 24 }}>
          {isLoading && <p style={{ color: '#666' }}>位置情報を取得中... / Getting location...</p>}
          {error && <p style={{ color: '#EF4444' }}>{error}</p>}
          {jisCode && <p style={{ color: '#22C55E', fontSize: 13 }}>✓ JISコード: {jisCode}</p>}

          {/* Detail level selection for social_issue only — Req: 6.5, 6.7 */}
          {category === 'social_issue' && (
            <div style={{ marginTop: 8 }}>
              <p style={{ fontWeight: 'bold', margin: '0 0 4px', fontSize: 13 }}>
                精度 / Detail level:
              </p>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <input
                  type="radio"
                  name="detailLevel"
                  value="municipality"
                  checked={detailLevel === 'municipality'}
                  onChange={() => handleDetailLevelChange('municipality')}
                />
                市区町村 / Municipality
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="radio"
                  name="detailLevel"
                  value="detailed"
                  checked={detailLevel === 'detailed'}
                  onChange={() => handleDetailLevelChange('detailed')}
                />
                詳細な場所 / Detailed location
              </label>
            </div>
          )}

          {/* Store name input for detailed social_issue posts — Req: 6.5 */}
          {category === 'social_issue' && detailLevel === 'detailed' && (
            <div style={{ marginTop: 8 }}>
              <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>
                店舗・場所名 / Store or place name:
              </label>
              <input
                type="text"
                value={storeName}
                onChange={e => handleStoreNameChange(e.target.value)}
                placeholder="例: ○○スーパー"
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  fontSize: 14,
                }}
              />
            </div>
          )}

          {/* personal_concern: municipality only notice — Req: 6.8 */}
          {category === 'personal_concern' && (
            <p style={{ fontSize: 12, color: '#666', marginTop: 8 }}>
              ※ 個人の悩みは市区町村レベルのみ保存されます
              <br />
              / Only municipality-level location is stored for personal concerns
            </p>
          )}
        </div>
      )}
    </div>
  )
}
