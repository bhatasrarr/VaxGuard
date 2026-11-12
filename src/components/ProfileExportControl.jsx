/**
 * @file ProfileExportControl.jsx
 * Core Module 4: Profile & Export Control.
 * Manages patient profile settings, Email/SMS notification toggle switches,
 * and simulated + functional PDF Report and CSV ledger exports with loading spinners
 * and success toast notifications across Light & Dark modes.
 */

import { useEffect, useState } from 'react'
import {
  UserCog,
  BellRing,
  FileDown,
  FileSpreadsheet,
  Loader2,
  ShieldCheck,
  RotateCcw,
  Save,
} from 'lucide-react'
import { useVaxGuard } from '../context/useVaxGuard.js'
import { REFERENCE_DATE_ISO } from '../data/mockHistory.js'
import { buildRecordsCsv, formatClinicalDate } from '../utils/vaccineLogic.js'
import QrCodeImage from './QrCodeImage.jsx'
import RippleButton from './RippleButton.jsx'

const NOTIFICATION_CHANNELS = [
  {
    key: 'emailReminders',
    title: 'Email Reminders',
    description:
      'Receive advance booster interval notices and PDF receipt copies via email.',
  },
  {
    key: 'smsAlerts',
    title: 'SMS Alerts',
    description:
      'Urgent mobile text notifications when a dose enters the 30-day Due Soon window.',
  },
  {
    key: 'weeklyDigest',
    title: 'Weekly Vault Digest',
    description:
      'Consolidated weekly protection score summary and seasonal clinic advisories.',
  },
  {
    key: 'overdueEscalation',
    title: 'Overdue Escalation',
    description:
      'High-priority alerts whenever a scheduled booster passes its clinical deadline.',
  },
]

export default function ProfileExportControl() {
  const {
    userProfile,
    enrichedRecords,
    analytics,
    updateProfile,
    toggleNotification,
    resetVault,
    notify,
  } = useVaxGuard()

  const [formState, setFormState] = useState({
    fullName: userProfile.fullName,
    dateOfBirth: userProfile.dateOfBirth,
    bloodType: userProfile.bloodType,
    email: userProfile.email,
    phone: userProfile.phone,
    primaryPhysician: userProfile.primaryPhysician,
    allergies: userProfile.allergies,
    emergencyContact: userProfile.emergencyContact,
  })

  // Keep form synchronized when vault is reset
  useEffect(() => {
    setFormState({
      fullName: userProfile.fullName,
      dateOfBirth: userProfile.dateOfBirth,
      bloodType: userProfile.bloodType,
      email: userProfile.email,
      phone: userProfile.phone,
      primaryPhysician: userProfile.primaryPhysician,
      allergies: userProfile.allergies,
      emergencyContact: userProfile.emergencyContact,
    })
  }, [userProfile])

  const [exportingType, setExportingType] = useState(null) // 'pdf' | 'csv' | null
  const [confirmReset, setConfirmReset] = useState(false)

  const handleSaveProfile = (e) => {
    e.preventDefault()
    const birthYear = Number(formState.dateOfBirth.slice(0, 4)) || 2001
    const currentYear = Number(REFERENCE_DATE_ISO.slice(0, 4))
    const age = Math.max(0, currentYear - birthYear)
    updateProfile({ ...formState, age })
  }

  /**
   * Simulates clinical PDF generation with spinner, then triggers browser print-to-PDF.
   */
  const handleGeneratePdf = () => {
    if (exportingType) return
    setExportingType('pdf')

    setTimeout(() => {
      setExportingType(null)
      notify('Clinical PDF Immunization Report generated and ready for saving.')
      window.print()
    }, 1100)
  }

  /**
   * Simulates CSV compilation with spinner, then downloads an RFC-4180 CSV file.
   */
  const handleExportCsv = () => {
    if (exportingType) return
    setExportingType('csv')

    setTimeout(() => {
      const csvContent = buildRecordsCsv(enrichedRecords)
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `VaxGuard_${userProfile.vaultId}_${REFERENCE_DATE_ISO}.csv`
      link.click()
      URL.revokeObjectURL(url)

      setExportingType(null)
      notify(`Exported ${enrichedRecords.length} immunization records to CSV.`)
    }, 950)
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B0F19] dark:text-white dark:focus:bg-[#0B0F19]'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-card-enter flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="bg-gradient-to-r from-amber-500 via-rose-500 to-violet-600 bg-clip-text font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent dark:from-amber-300 dark:via-rose-400 dark:to-purple-400">
            Profile &amp; Export Control
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage personal medical demographics, alert channels, and clinical report exports
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2 text-xs font-semibold text-slate-600 backdrop-blur-md transition-all duration-200 hover:scale-[1.02] hover:border-rose-300 hover:text-rose-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Vault
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs dark:border-rose-500/40 dark:bg-rose-500/10">
            <span className="font-semibold text-rose-800 dark:text-rose-300">
              Restore defaults?
            </span>
            <button
              type="button"
              onClick={() => {
                resetVault()
                setConfirmReset(false)
              }}
              className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-500"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-0 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 7 Cols: Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          style={{ animationDelay: '60ms' }}
          className="animate-card-enter space-y-5 rounded-3xl border border-slate-200/70 bg-white/75 p-7 sm:p-8 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20 xl:col-span-7"
        >
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 ring-1 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/30">
              <UserCog className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Patient Demographics &amp; Clinical Profile
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Included on verified immunization reports &amp; emergency passes
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Full Legal Name
              </label>
              <input
                type="text"
                required
                value={formState.fullName}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, fullName: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Date of Birth
                </label>
                <input
                  type="date"
                  required
                  max={REFERENCE_DATE_ISO}
                  value={formState.dateOfBirth}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, dateOfBirth: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Blood Type
                </label>
                <select
                  value={formState.bloodType}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, bloodType: e.target.value }))
                  }
                  className={inputClass}
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Email Address
              </label>
              <input
                type="email"
                value={formState.email}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, email: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                SMS Mobile Number
              </label>
              <input
                type="tel"
                value={formState.phone}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, phone: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Primary Physician
              </label>
              <input
                type="text"
                value={formState.primaryPhysician}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, primaryPhysician: e.target.value }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Emergency Contact
              </label>
              <input
                type="text"
                value={formState.emergencyContact}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, emergencyContact: e.target.value }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
              Documented Allergies &amp; Contraindications
            </label>
            <input
              type="text"
              value={formState.allergies}
              onChange={(e) =>
                setFormState((s) => ({ ...s, allergies: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div className="flex justify-end pt-2">
            <RippleButton
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500"
            >
              <Save className="h-4 w-4" />
              Save Profile Changes
            </RippleButton>
          </div>
        </form>

        {/* Right 5 Cols: Notification Preferences + Export Module */}
        <div className="space-y-6 xl:col-span-5">
          {/* Notification Toggles */}
          <div
            style={{ animationDelay: '120ms' }}
            className="animate-card-enter space-y-4 rounded-3xl border border-slate-200/70 bg-white/75 p-7 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30">
                <BellRing className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Notification Preferences
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure automated Email &amp; SMS clinical reminders
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {NOTIFICATION_CHANNELS.map((channel) => {
                const enabled = Boolean(userProfile.notifications?.[channel.key])
                return (
                  <div
                    key={channel.key}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/60 p-4 backdrop-blur-md transition-all duration-200 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/[0.08]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {channel.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {channel.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`Toggle ${channel.title}`}
                      onClick={() => toggleNotification(channel.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-all duration-200 hover:scale-[1.04] ${
                        enabled
                          ? 'bg-emerald-500'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${
                          enabled ? 'translate-x-5.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Dedicated Export Control Module */}
          <div
            style={{ animationDelay: '180ms' }}
            className="animate-card-enter relative overflow-hidden space-y-4 rounded-3xl border border-slate-200/70 bg-white/75 p-7 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 ring-1 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/30">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Clinical Export Control
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Cryptographically signed portable health records
                  </p>
                </div>
              </div>
              <QrCodeImage
                payload={JSON.stringify({
                  vaultId: userProfile.vaultId,
                  name: userProfile.fullName,
                  totalRecords: enrichedRecords.length,
                  immunityRate: analytics.immunityRate,
                })}
                size={64}
                alt="Vault verification QR"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <RippleButton
                disabled={Boolean(exportingType)}
                onClick={handleGeneratePdf}
                className="rounded-xl bg-blue-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 disabled:opacity-70"
              >
                {exportingType === 'pdf' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating PDF…
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" />
                    Generate PDF Report
                  </>
                )}
              </RippleButton>

              <RippleButton
                disabled={Boolean(exportingType)}
                onClick={handleExportCsv}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-70 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
              >
                {exportingType === 'csv' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Compiling CSV…
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-4 w-4" />
                    Export to CSV
                  </>
                )}
              </RippleButton>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              PDF generation compiles a print-ready clinical summary as of{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {formatClinicalDate(REFERENCE_DATE_ISO)}
              </strong>
              ; CSV exports all {enrichedRecords.length} vault entries in RFC-4180 format.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
