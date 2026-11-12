/**
 * @file Icons3D.jsx
 * Tactile 3D-styled multi-gradient SVG icons with glossy highlights, inner shadows,
 * and glowing drop shadows for VaxGuard's sidebar navigation and KPI cards.
 * Uses React's useId() so SVG <defs> gradient/filter IDs never collide across mounts.
 */

import { useId } from 'react'

/**
 * 3D Brand Shield Crest with sapphire-cyan-emerald gradient and glossy highlight.
 */
export function Shield3DIcon({ className = 'h-7 w-7' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={`${className} drop-shadow-[0_6px_12px_rgba(14,165,233,0.45)]`}
    >
      <defs>
        <linearGradient id={`sh-bg-${uid}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient id={`sh-gloss-${uid}`} x1="12" y1="6" x2="36" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path
        d="M24 3L7 10.5V22.5C7 33.4 14.3 42.9 24 45.5C33.7 42.9 41 33.4 41 22.5V10.5L24 3Z"
        fill={`url(#sh-bg-${uid})`}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1.4"
      />
      <path
        d="M24 5L9.5 11.4V22C9.5 24 10 26 10.7 27.8C16 20 26 16.5 38.5 19.5V11.4L24 5Z"
        fill={`url(#sh-gloss-${uid})`}
      />
      <path
        d="M17.5 24.5L21.8 28.8L31 19.2"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * 3D Analytics Hub icon (glowing cyan/violet/emerald telemetry bars on glossy tile).
 */
export function AnalyticsHub3DIcon({ className = 'h-6 w-6' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={`${className} drop-shadow-[0_4px_8px_rgba(59,130,246,0.4)]`}
    >
      <defs>
        <linearGradient id={`ah-tile-${uid}`} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id={`ah-bar-${uid}`} x1="0" y1="10" x2="0" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#A5F3FC" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="10"
        fill={`url(#ah-tile-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      <rect x="9.5" y="21" width="4.5" height="9" rx="2" fill={`url(#ah-bar-${uid})`} fillOpacity="0.88" />
      <rect x="17.8" y="14" width="4.5" height="16" rx="2" fill={`url(#ah-bar-${uid})`} />
      <rect x="26" y="10" width="4.5" height="20" rx="2" fill="#6EE7B7" />
    </svg>
  )
}

/**
 * 3D Smart Vaccine Ledger icon (layered glowing emerald/teal dossier).
 */
export function Ledger3DIcon({ className = 'h-6 w-6' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={`${className} drop-shadow-[0_4px_8px_rgba(16,185,129,0.4)]`}
    >
      <defs>
        <linearGradient id={`lg-tile-${uid}`} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="10"
        fill={`url(#lg-tile-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      <rect x="10" y="11" width="20" height="4" rx="2" fill="#FFFFFF" />
      <rect x="10" y="18" width="14" height="3.5" rx="1.75" fill="#CCFBF1" />
      <rect x="10" y="24.5" width="17" height="3.5" rx="1.75" fill="#99F6E4" />
      <circle cx="28" cy="20" r="2.2" fill="#FDE047" />
    </svg>
  )
}

/**
 * 3D Secure Entry & Upload icon (purple-fuchsia-cyan glowing upload capsule).
 */
export function UploadEntry3DIcon({ className = 'h-6 w-6' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={`${className} drop-shadow-[0_4px_8px_rgba(168,85,247,0.42)]`}
    >
      <defs>
        <linearGradient id={`up-tile-${uid}`} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EC4899" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="10"
        fill={`url(#up-tile-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      <path
        d="M20 11L13.5 17.8H17.5V24.5H22.5V17.8H26.5L20 11Z"
        fill="#FFFFFF"
      />
      <rect x="11" y="27" width="18" height="3" rx="1.5" fill="#F5D0FE" />
    </svg>
  )
}

/**
 * 3D Profile & Export Control icon (amber-rose-violet tactile control prism).
 */
export function ProfileControl3DIcon({ className = 'h-6 w-6' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={`${className} drop-shadow-[0_4px_8px_rgba(245,158,11,0.4)]`}
    >
      <defs>
        <linearGradient id={`pr-tile-${uid}`} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="10"
        fill={`url(#pr-tile-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      <rect x="10" y="13.5" width="20" height="2.6" rx="1.3" fill="rgba(255,255,255,0.5)" />
      <circle cx="16.5" cy="14.8" r="3.4" fill="#FFFFFF" />
      <rect x="10" y="23.5" width="20" height="2.6" rx="1.3" fill="rgba(255,255,255,0.5)" />
      <circle cx="24.5" cy="24.8" r="3.4" fill="#FEF08A" />
    </svg>
  )
}

/**
 * 3D KPI Icon 1: Total Vaccines (glossy cyan-blue-indigo 3D syringe prism).
 */
export function SyringeKpi3DIcon({ className = 'h-11 w-11' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={`${className} drop-shadow-[0_8px_16px_rgba(6,182,212,0.45)]`}
    >
      <defs>
        <linearGradient id={`sy-bg-${uid}`} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id={`sy-gloss-${uid}`} x1="8" y1="4" x2="36" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="13"
        fill={`url(#sy-bg-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.4"
      />
      <path d="M6 17C6 10 10 6 17 6H31C38 6 42 10 42 17V18C32 22 16 22 6 18V17Z" fill={`url(#sy-gloss-${uid})`} />
      {/* 3D Syringe silhouette */}
      <path
        d="M29.5 13.5L34.5 18.5M32 16L27.5 20.5M20 19.5L28.5 28L20.5 36L12 27.5L20 19.5ZM16 23.5L24.5 32M15 33L11.5 36.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M18 26.5L23 21.5L26.5 25L21.5 30L18 26.5Z" fill="#67E8F9" fillOpacity="0.9" />
    </svg>
  )
}

/**
 * 3D KPI Icon 2: Fully Immunized Diseases (radiant emerald-teal-lime shield).
 */
export function ImmunityShield3DIcon({ className = 'h-11 w-11' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={`${className} drop-shadow-[0_8px_16px_rgba(16,185,129,0.45)]`}
    >
      <defs>
        <linearGradient id={`im-bg-${uid}`} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id={`im-gloss-${uid}`} x1="8" y1="4" x2="36" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="13"
        fill={`url(#im-bg-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.4"
      />
      <path d="M6 17C6 10 10 6 17 6H31C38 6 42 10 42 17V18C32 22 16 22 6 18V17Z" fill={`url(#im-gloss-${uid})`} />
      <path
        d="M24 12L14 16.5V23.8C14 30.2 18.2 35.8 24 37.5C29.8 35.8 34 30.2 34 23.8V16.5L24 12Z"
        fill="rgba(255,255,255,0.22)"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      <path
        d="M19.5 24.5L22.6 27.6L28.8 21.2"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * 3D KPI Icon 3: Upcoming Doses (vivid amber-orange-rose booster timer badge).
 */
export function CountdownClock3DIcon({ className = 'h-11 w-11' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={`${className} drop-shadow-[0_8px_16px_rgba(245,158,11,0.45)]`}
    >
      <defs>
        <linearGradient id={`cc-bg-${uid}`} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#F43F5E" />
        </linearGradient>
        <linearGradient id={`cc-gloss-${uid}`} x1="8" y1="4" x2="36" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="13"
        fill={`url(#cc-bg-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.4"
      />
      <path d="M6 17C6 10 10 6 17 6H31C38 6 42 10 42 17V18C32 22 16 22 6 18V17Z" fill={`url(#cc-gloss-${uid})`} />
      <circle cx="24" cy="25" r="10" fill="rgba(255,255,255,0.2)" stroke="#FFFFFF" strokeWidth="2.2" />
      <path d="M24 19.5V25.2L28 27.6" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20.5 12H27.5" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

