import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

/**
 * Renders a crisp, scannable QR code data URL using the `qrcode` package.
 */
export default function QrCodeImage({ payload, size = 148, alt = 'Verification QR Code' }) {
  const [dataUrl, setDataUrl] = useState('')

  useEffect(() => {
    let active = true
    QRCode.toDataURL(payload, {
      width: size * 2,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setDataUrl(url)
      })
      .catch(() => {
        if (active) setDataUrl('')
      })

    return () => {
      active = false
    }
  }, [payload, size])

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-xs text-slate-500 dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-400"
      >
        Generating QR…
      </div>
    )
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-700"
    />
  )
}

