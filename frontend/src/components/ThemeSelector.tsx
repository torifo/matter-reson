// ThemeSelector Component — Task 13.2
// Req: 1.1, 1.2, 10.5

import React from 'react'
import { THEME_OPTIONS, type ThemeName } from '../config/tamagui.config'

interface ThemeSelectorProps {
  currentTheme: ThemeName
  onSelect: (theme: ThemeName) => void
}

/**
 * UI for selecting from four theme options
 * 4つのテーマオプションから選択するUI
 * Req: 1.1, 1.2 — instant apply, no reload
 */
export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ currentTheme, onSelect }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p style={{ fontWeight: 'bold', margin: '0 0 8px' }}>
        Theme / テーマ
      </p>
      {THEME_OPTIONS.map(option => (
        <button
          key={option.name}
          onClick={() => onSelect(option.name)}
          aria-pressed={currentTheme === option.name}
          style={{
            padding: '12px 16px',
            borderRadius: 8,
            border: currentTheme === option.name ? '2px solid #0066CC' : '2px solid #ccc',
            background: currentTheme === option.name ? '#E6F0FF' : '#fff',
            fontWeight: currentTheme === option.name ? 'bold' : 'normal',
            cursor: 'pointer',
            textAlign: 'left',
            minHeight: 48, // accessible tap target
          }}
        >
          <span>{option.labelEn}</span>
          <span style={{ color: '#666', marginLeft: 8 }}>/ {option.labelJa}</span>
        </button>
      ))}
    </div>
  )
}
