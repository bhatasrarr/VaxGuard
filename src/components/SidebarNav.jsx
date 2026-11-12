/**
 * @file SidebarNav.jsx
 * Glassmorphic responsive navigation shell featuring tactile 3D SVG icons,
 * left-edge active indicator bar, collapsible mobile drawer, and Light/Dark toggle.
 */

import { useState } from 'react'
import { Menu, X, Lock, Sun, Moon } from 'lucide-react'
import { useVaxGuard } from '../context/useVaxGuard.js'
import {
  Shield3DIcon,
  AnalyticsHub3DIcon,
  Ledger3DIcon,
  UploadEntry3DIcon,
  ProfileControl3DIcon,
} from './Icons3D.jsx'

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Analytics Hub',
    subtitle: 'KPIs & immunity charts',
    Icon3D: AnalyticsHub3DIcon,
  },
  {
    id: 'ledger',
    label: 'Smart Vaccine Ledger',
    subtitle: 'Sortable dose history',
    Icon3D: Ledger3DIcon,
  },
  {
    id: 'entry',
    label: 'Secure Entry & Upload',
    subtitle: 'Log dose & scan proof',
    Icon3D: UploadEntry3DIcon,
  },
  {
    id: 'profile',
    label: 'Profile & Export Control',
    subtitle: 'Settings, PDF & CSV',
    Icon3D: ProfileControl3DIcon,
  },
]

export default function SidebarNav() {
  const { activeView, navigateTo, userProfile, analytics, theme, toggleTheme } =
    useVaxGuard()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNavClick = (viewId) => {
    navigateTo(viewId)
    setMobileOpen(false)
  }

  const initials = userProfile.fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between border-r border-slate-200/70 bg-white/75 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-6 dark:border-white/10">
          <div className="flex items-center gap-3.5">
            <Shield3DIcon className="h-10 w-10 shrink-0" />
            <div>
              <span className="block bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 bg-clip-text font-display text-xl font-extrabold tracking-tight text-transparent dark:from-cyan-300 dark:via-blue-400 dark:to-emerald-300">
                VaxGuard
              </span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Immunization Vault
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-500 transition-all duration-200 hover:scale-[1.05] hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Subject Identity Glass Card */}
        <div className="border-b border-slate-200/70 px-4 py-5 dark:border-white/10">
          <div className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-sm font-bold text-white shadow-md shadow-blue-500/25">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {userProfile.fullName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Age {userProfile.age} · Blood {userProfile.bloodType}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-[11px] dark:border-white/10">
              <span className="font-mono text-slate-500">
                {userProfile.vaultId}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
                Encrypted
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links with Left-Edge Active Indicator & 3D Icons */}
        <nav className="space-y-2 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const { Icon3D } = item
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`group relative w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left transition-all duration-200 ${
                  isActive
                    ? 'border border-slate-200/80 bg-gradient-to-r from-blue-500/12 via-cyan-500/8 to-transparent text-slate-900 shadow-xs dark:border-white/10 dark:from-cyan-500/15 dark:via-blue-500/10 dark:to-transparent dark:text-white'
                    : 'border border-transparent text-slate-600 hover:scale-[1.01] hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-100'
                }`}
              >
                {/* Bright vertical indicator bar on left edge for active route */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-cyan-400 via-blue-500 to-emerald-400 shadow-[0_0_12px_rgba(56,189,248,0.7)]" />
                )}

                <div className="flex items-center gap-3.5">
                  <div className="transition-transform duration-200 group-hover:scale-105">
                    <Icon3D className="h-9 w-9" />
                  </div>
                  <div>
                    <span className="block text-sm font-semibold leading-tight">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {item.subtitle}
                    </span>
                  </div>
                </div>

                {item.id === 'dashboard' && analytics.upcomingDosesCount > 0 && (
                  <span className="rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-[0_0_12px_rgba(245,158,11,0.45)]">
                    {analytics.upcomingDosesCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Theme Switcher & Security Status */}
      <div className="space-y-3 border-t border-slate-200/70 p-4 dark:border-white/10">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light and dark theme"
          className="w-full flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 text-xs font-semibold text-slate-700 backdrop-blur-md transition-all duration-200 hover:scale-[1.02] hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 text-cyan-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
            {theme === 'dark' ? 'Dark Glass Mode' : 'Light Glass Mode'}
          </span>
          <span className="rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Switch
          </span>
        </button>

        <div className="rounded-xl border border-slate-200/80 bg-white/50 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            Zero-Trust Local Vault
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            Clinical dates &amp; scanned proofs stay local with SHA-256 verification.
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Fixed Desktop Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Top Glass Header */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/75 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75 lg:hidden">
        <div className="flex items-center gap-2.5">
          <Shield3DIcon className="h-9 w-9" />
          <div>
            <span className="block bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 bg-clip-text font-display text-base font-extrabold tracking-tight text-transparent dark:from-cyan-300 dark:to-emerald-300 leading-none">
              VaxGuard
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {userProfile.fullName}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
            className="rounded-xl border border-slate-200/80 bg-white/70 p-2 text-slate-700 transition-all duration-200 hover:scale-[1.03] dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-blue-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:scale-[1.02] dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
        </div>
      </header>

      {/* Collapsible Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarBody()}
          </div>
        </div>
      )}
    </>
  )
}
