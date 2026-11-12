/**
 * @file RippleButton.jsx
 * Interactive button wrapper providing an expanding radial click-ripple animation
 * and tactile hover elevation tailored to the dark VaxGuard UI.
 */

import { useState } from 'react'

export default function RippleButton({
  children,
  onClick,
  className = '',
  type = 'button',
  disabled = false,
  ...rest
}) {
  const [ripples, setRipples] = useState([])

  const handleClick = (e) => {
    if (disabled) return

    const rect = e.currentTarget.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const x = e.clientX ? e.clientX - rect.left - size / 2 : rect.width / 2 - size / 2
    const y = e.clientY ? e.clientY - rect.top - size / 2 : rect.height / 2 - size / 2

    const id = Date.now() + Math.random()
    setRipples((prev) => [...prev, { id, x, y, size }])

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id))
    }, 580)

    if (onClick) onClick(e)
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={`relative overflow-hidden transition-all duration-200 enabled:hover:scale-[1.02] enabled:hover:brightness-105 enabled:active:scale-[0.98] ${className}`}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
          }}
          className="pointer-events-none absolute rounded-full bg-current/25 animate-ripple"
        />
      ))}
    </button>
  )
}

