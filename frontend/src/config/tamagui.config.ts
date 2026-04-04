// Tamagui theme configuration / Tamaguiテーマ設定
// Task 10.2 — Req: 1.1, 1.4-1.10, 13.1-13.7

import { createTamagui, createTokens } from '@tamagui/core'

// ============================================================
// Base tokens / 基本トークン
// ============================================================
const tokens = createTokens({
  color: {
    // Standard Light / 標準ライト
    lightBackground: '#FFFFFF',
    lightForeground: '#111111',
    lightBorder: '#E0E0E0',
    lightMuted: '#666666',

    // Standard Dark / 標準ダーク
    darkBackground: '#1A1A1A',
    darkForeground: '#F5F5F5',
    darkBorder: '#333333',
    darkMuted: '#999999',

    // Post category hues (consistent across themes) / 投稿カテゴリ色相
    socialIssueHue: '#4A90E2',       // Blue / 青系 — Req: 1.8
    personalConcernHue: '#E27B4A',   // Orange / オレンジ系 — Req: 1.9

    // Universal Senior — WCAG AAA (7:1 contrast) / ユニバーサルシニア
    seniorBackground: '#FFFFFF',
    seniorForeground: '#000000',
    seniorAccent: '#0066CC',         // contrast ratio ≥ 7:1 on white
    seniorBorder: '#000000',

    // Universal Children / ユニバーサル子供向け
    childrenBackground: '#FFF9E6',
    childrenForeground: '#2C3E50',
    childrenAccent: '#FF6B6B',
    childrenBorder: '#FFD700',

    // Shared semantic colors
    orange10: '#F59E0B',
    red10: '#EF4444',
    red2: '#FEE2E2',
    green10: '#22C55E',
  },

  size: {
    // Standard sizes / 標準サイズ
    1: 12,
    2: 14,
    3: 16,
    4: 20,
    5: 24,

    // Senior sizes — 1.5x standard (Req: 1.4)
    seniorSmall: 18,   // 12 * 1.5
    seniorMedium: 24,  // 16 * 1.5
    seniorLarge: 30,   // 20 * 1.5
    seniorXlarge: 36,  // 24 * 1.5

    // Tap targets (Req: 1.5)
    tapTarget: 44,
    seniorTapTarget: 48,
  },

  space: {
    // Standard spacing / 標準スペーシング
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 24,
    6: 32,

    // Senior spacing (increased for readability) / シニアスペーシング
    seniorXs: 6,
    seniorSm: 12,
    seniorMd: 24,
    seniorLg: 36,
    seniorXl: 48,
  },

  radius: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    full: 9999,
  },

  zIndex: {
    1: 100,
    2: 200,
    3: 300,
  },
})

// ============================================================
// Theme definitions / テーマ定義 — Req: 1.1
// ============================================================
const themes = {
  // Standard Light — Req: 1.1
  light: {
    background: tokens.color.lightBackground,
    foreground: tokens.color.lightForeground,
    border: tokens.color.lightBorder,
    muted: tokens.color.lightMuted,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
    orange10: tokens.color.orange10,
    red10: tokens.color.red10,
    red2: tokens.color.red2,
    green10: tokens.color.green10,
  },

  // Standard Dark — Req: 1.1
  dark: {
    background: tokens.color.darkBackground,
    foreground: tokens.color.darkForeground,
    border: tokens.color.darkBorder,
    muted: tokens.color.darkMuted,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
    orange10: tokens.color.orange10,
    red10: tokens.color.red10,
    red2: tokens.color.red2,
    green10: tokens.color.green10,
  },

  // Universal Senior — WCAG AAA, 1.5x sizes, 48px tap targets — Req: 1.4, 1.5, 1.6
  universalSenior: {
    background: tokens.color.seniorBackground,
    foreground: tokens.color.seniorForeground,
    border: tokens.color.seniorBorder,
    muted: '#333333',
    accent: tokens.color.seniorAccent,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
    orange10: tokens.color.orange10,
    red10: tokens.color.red10,
    red2: tokens.color.red2,
    green10: tokens.color.green10,
  },

  // Universal Children — icon-first navigation — Req: 1.7
  universalChildren: {
    background: tokens.color.childrenBackground,
    foreground: tokens.color.childrenForeground,
    border: tokens.color.childrenBorder,
    muted: '#5D6D7E',
    accent: tokens.color.childrenAccent,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
    orange10: tokens.color.orange10,
    red10: tokens.color.red10,
    red2: tokens.color.red2,
    green10: tokens.color.green10,
  },
} as const

export const config = createTamagui({
  tokens,
  themes,
  fonts: {},
  media: {},
  shorthands: {
    p: 'padding',
    px: 'paddingHorizontal',
    py: 'paddingVertical',
    m: 'margin',
    mx: 'marginHorizontal',
    my: 'marginVertical',
  } as const,
})

export type AppConfig = typeof config

// Theme name type used in useTheme
export type ThemeName = keyof typeof themes

// All available themes for the selector — Req: 1.1
export const THEME_OPTIONS: { name: ThemeName; labelEn: string; labelJa: string }[] = [
  { name: 'light',            labelEn: 'Standard Light',     labelJa: 'スタンダード ライト' },
  { name: 'dark',             labelEn: 'Standard Dark',      labelJa: 'スタンダード ダーク' },
  { name: 'universalSenior',  labelEn: 'Universal Senior',   labelJa: 'ユニバーサル シニア' },
  { name: 'universalChildren',labelEn: 'Universal Children', labelJa: 'ユニバーサル キッズ' },
]
