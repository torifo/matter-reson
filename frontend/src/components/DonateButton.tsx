// DonateButton — Task 20.2
// Req: 9.5 — Donation/support button (payment provider integration placeholder)

import React from 'react'

interface DonateButtonProps {
  /** Payment provider URL — injected via env or prop to avoid hardcoding */
  donationUrl?: string
}

export const DonateButton: React.FC<DonateButtonProps> = ({
  donationUrl = import.meta.env.VITE_DONATION_URL ?? '#',
}) => {
  const handleClick = () => {
    if (donationUrl === '#') return
    window.open(donationUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <button
      onClick={handleClick}
      aria-label="支援する / Support this project"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '10px 18px',
        background: '#F59E0B',
        color: '#fff',
        border: 'none',
        borderRadius: 8,
        fontWeight: 'bold',
        fontSize: 14,
        cursor: donationUrl === '#' ? 'not-allowed' : 'pointer',
        opacity: donationUrl === '#' ? 0.6 : 1,
        width: '100%',
        justifyContent: 'center',
      }}
    >
      ❤️ 支援する / Support Us
    </button>
  )
}
