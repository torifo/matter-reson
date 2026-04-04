// AdBanner — Task 20.1
// Req: 9.4 — Reserve designated area for context-based ads.
// Req: 9.6 — Logs aggregated impression events (no user identity).
//
// Env vars:
//   VITE_ENABLE_ADS=true          — enable real ad rendering (production only)
//   VITE_AD_CLIENT=ca-pub-XXXX    — AdSense publisher ID
//   VITE_AD_SLOT=XXXXXXXXXX       — AdSense ad slot ID
//   VITE_AD_NETWORK_SCRIPT        — URL of the ad network <script> src
//                                   defaults to AdSense CDN if VITE_AD_CLIENT is set

import React, { useEffect, useRef } from 'react'
import type { APIClient } from '../utils/apiClient'

interface AdBannerProps {
  placement: 'feed_top' | 'feed_between' | 'post_bottom'
  apiClient: APIClient
}

const ADS_ENABLED = import.meta.env.VITE_ENABLE_ADS === 'true'
const AD_CLIENT   = import.meta.env.VITE_AD_CLIENT ?? ''
const AD_SLOT     = import.meta.env.VITE_AD_SLOT ?? ''
const AD_SCRIPT   = import.meta.env.VITE_AD_NETWORK_SCRIPT
  ?? (AD_CLIENT ? `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}` : '')

// Inject the external ad script once per page load
function ensureAdScript() {
  if (!AD_SCRIPT || document.querySelector(`script[src="${AD_SCRIPT}"]`)) return
  const s = document.createElement('script')
  s.src = AD_SCRIPT
  s.async = true
  s.crossOrigin = 'anonymous'
  document.head.appendChild(s)
}

export const AdBanner: React.FC<AdBannerProps> = ({ placement, apiClient }) => {
  const insRef = useRef<HTMLModElement>(null)

  useEffect(() => {
    // Self-contained impression log (privacy-safe, Req: 9.6)
    apiClient.logAdImpression(placement).catch(() => {})

    if (!ADS_ENABLED) return

    ensureAdScript()

    // Trigger the ad network to fill this slot
    try {
      ;(
        (window as any).adsbygoogle =
          (window as any).adsbygoogle ?? []
      ).push({})
    } catch {
      // Ad network unavailable — fail silently
    }
  }, [placement])

  // ── Placeholder (dev / test / ads disabled) ──────────────────────────────
  if (!ADS_ENABLED) {
    return (
      <div
        aria-label="広告枠（開発中） / Ad slot (dev)"
        style={{
          width: '100%',
          minHeight: 60,
          background: '#F9F9F9',
          border: '1px dashed #DDD',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '8px 0',
          color: '#BBB',
          fontSize: 11,
        }}
      >
        [広告枠 / Ad — {placement}]
      </div>
    )
  }

  // ── Production: render AdSense ins tag (or generic container) ────────────
  return (
    <div
      aria-label="広告 / Advertisement"
      style={{ width: '100%', minHeight: 60, margin: '8px 0', overflow: 'hidden' }}
    >
      {AD_CLIENT && AD_SLOT ? (
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={AD_CLIENT}
          data-ad-slot={AD_SLOT}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        // Generic slot — replace ins content via ad network dashboard
        <div id={`ad-${placement}`} style={{ minHeight: 60 }} />
      )}
    </div>
  )
}
