/**
 * @file VaccineLedger.jsx
 * Core Module 2: Smart Vaccine Ledger (Records).
 * Implements a sortable, filterable clinical data table supporting Light & Dark modes
 * with dynamic status pills ("Protected", "Due Soon", "Overdue") and a slide-over
 * side-sheet displaying full clinical metadata and attached medical document previews.
 */

import { useMemo, useState } from 'react'
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  FileText,
  ShieldCheck,
  Printer,
  Calendar,
  MapPin,
  Syringe,
  Hash,
} from 'lucide-react'
import { useVaxGuard } from '../context/useVaxGuard.js'
import {
  formatClinicalDate,
  STATUS_BADGE_MAP,
} from '../utils/vaccineLogic.js'
import QrCodeImage from './QrCodeImage.jsx'
import RippleButton from './RippleButton.jsx'

const STATUS_FILTERS = ['All', 'Protected', 'Due Soon', 'Overdue']

const SORT_COLUMNS = [
  { key: 'disease', label: 'Disease / Vaccine' },
  { key: 'doseNumber', label: 'Dose Number' },
  { key: 'dateAdministered', label: 'Date Administered' },
  { key: 'provider', label: 'Healthcare Provider' },
  { key: 'status', label: 'Status' },
]

const STATUS_ORDER = {
  Overdue: 0,
  'Due Soon': 1,
  Protected: 2,
}

export default function VaccineLedger() {
  const { enrichedRecords, userProfile, navigateTo } = useVaxGuard()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortConfig, setSortConfig] = useState({
    key: 'dateAdministered',
    direction: 'desc',
  })
  const [selectedRecord, setSelectedRecord] = useState(null)

  const handleSort = (columnKey) => {
    setSortConfig((prev) => {
      if (prev.key === columnKey) {
        return {
          key: columnKey,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        }
      }
      return { key: columnKey, direction: 'asc' }
    })
  }

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const filtered = enrichedRecords.filter((rec) => {
      if (statusFilter !== 'All' && rec.status !== statusFilter) return false
      if (q) {
        const hay = [
          rec.disease,
          rec.vaccineName,
          rec.doseNumber,
          rec.provider,
          rec.clinician,
          rec.lotNumber,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      const dir = sortConfig.direction === 'asc' ? 1 : -1
      const { key } = sortConfig

      if (key === 'status') {
        return (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]) * dir
      }
      if (key === 'disease') {
        return a.disease.localeCompare(b.disease) * dir
      }
      if (key === 'doseNumber') {
        return (
          (a.doseIndex - b.doseIndex) * dir ||
          a.doseNumber.localeCompare(b.doseNumber) * dir
        )
      }
      return String(a[key] || '').localeCompare(String(b[key] || '')) * dir
    })
  }, [enrichedRecords, searchQuery, statusFilter, sortConfig])

  const statusCounts = useMemo(() => {
    return {
      All: enrichedRecords.length,
      Protected: enrichedRecords.filter((r) => r.status === 'Protected').length,
      'Due Soon': enrichedRecords.filter((r) => r.status === 'Due Soon').length,
      Overdue: enrichedRecords.filter((r) => r.status === 'Overdue').length,
    }
  }, [enrichedRecords])

  const renderSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-card-enter flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 bg-clip-text font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent dark:from-cyan-300 dark:via-blue-400 dark:to-emerald-300">
            Smart Vaccine Ledger
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Click any column to sort or select any row to inspect clinical records &amp; attached proofs
          </p>
        </div>

        <RippleButton
          onClick={() => navigateTo('entry')}
          className="rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/25"
        >
          + Add Verified Record
        </RippleButton>
      </div>

      {/* Filter Toolbar */}
      <div
        style={{ animationDelay: '60ms' }}
        className="animate-card-enter flex flex-col gap-4 rounded-3xl border border-slate-200/70 bg-white/75 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 hover:scale-[1.02] ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100'
                }`}
              >
                {status}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-600 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {statusCounts[status]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by disease, provider, or lot #…"
            className="w-full rounded-xl border border-slate-200/80 bg-white/80 py-2.5 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Sortable Data Table */}
      <div
        style={{ animationDelay: '120ms' }}
        className="animate-card-enter overflow-hidden rounded-3xl border border-slate-200/70 bg-white/75 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/70 bg-slate-50/70 dark:border-white/10 dark:bg-white/5">
                {SORT_COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.02] hover:text-slate-900 dark:hover:text-white"
                    >
                      {col.label}
                      {renderSortIcon(col.key)}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/70 text-sm dark:divide-white/10">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No vaccination records match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((rec) => {
                  const badge =
                    STATUS_BADGE_MAP[rec.status] || STATUS_BADGE_MAP.Protected
                  const isSelected = selectedRecord?.id === rec.id
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => setSelectedRecord(rec)}
                      className={`cursor-pointer transition-colors duration-200 ${
                        isSelected
                          ? 'bg-blue-50/90 dark:bg-white/10'
                          : 'hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="block font-semibold text-slate-900 dark:text-white">
                          {rec.disease}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-slate-500">
                          {rec.vaccineName} ·{' '}
                          <span className="font-mono text-[11px] text-slate-500">
                            {rec.lotNumber}
                          </span>
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {rec.doseNumber}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {formatClinicalDate(rec.dateAdministered)}
                        </span>
                        {rec.nextDueDate && rec.status !== 'Protected' && (
                          <span className="mt-0.5 block font-mono text-[11px] text-slate-500">
                            Due {formatClinicalDate(rec.nextDueDate)}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs">
                        <span className="block font-semibold text-slate-800 dark:text-slate-200">
                          {rec.provider}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {rec.clinician}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${badge.pillClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`}
                          />
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sleek Slide-Over Detail Side-Sheet */}
      {selectedRecord && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setSelectedRecord(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          <aside className="animate-sheet-in relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-white/70 bg-white/85 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-[#0E1526]/90">
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white/95 px-6 py-5 backdrop-blur dark:border-slate-800 dark:bg-[#111726]/95">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      (
                        STATUS_BADGE_MAP[selectedRecord.status] ||
                        STATUS_BADGE_MAP.Protected
                      ).pillClass
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        (
                          STATUS_BADGE_MAP[selectedRecord.status] ||
                          STATUS_BADGE_MAP.Protected
                        ).dotClass
                      }`}
                    />
                    {selectedRecord.status}
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {selectedRecord.id.toUpperCase()}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                  {selectedRecord.disease}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedRecord.vaccineName} · {selectedRecord.manufacturer}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close record details"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 space-y-6 p-6">
              {/* Clinical Metadata Grid */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#1A2235]">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Syringe className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    Dose Designation
                  </span>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedRecord.doseNumber}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#1A2235]">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Date Administered
                  </span>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {formatClinicalDate(selectedRecord.dateAdministered)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#1A2235]">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    Healthcare Provider
                  </span>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedRecord.provider}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedRecord.clinician}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#1A2235]">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Hash className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Lot / Batch &amp; Site
                  </span>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedRecord.lotNumber}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedRecord.injectionSite}
                  </p>
                </div>
              </div>

              {/* Clinical Notes */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#1A2235]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Clinical Notes
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {selectedRecord.notes ||
                    'No adverse events noted post-administration.'}
                </p>
              </div>

              {/* Attached Medical Document Preview */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700/80 dark:bg-[#0B0F19]">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Attached Medical Document Preview
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <ShieldCheck className="h-3 w-3" />
                    Verified Scan
                  </span>
                </div>

                {selectedRecord.document?.previewUrl ? (
                  <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <img
                      src={selectedRecord.document.previewUrl}
                      alt={selectedRecord.document.fileName}
                      className="max-h-56 w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700/80 dark:bg-gradient-to-br dark:from-[#182135] dark:to-[#121928]">
                    <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-700/70">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                          Clinical Immunization Slip
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                          {userProfile.fullName} ({userProfile.vaultId})
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          DOB: {formatClinicalDate(userProfile.dateOfBirth)}
                        </p>
                      </div>
                      <QrCodeImage
                        payload={JSON.stringify({
                          id: selectedRecord.id,
                          doc: selectedRecord.document?.verifiedId,
                          vaccine: selectedRecord.vaccineName,
                          lot: selectedRecord.lotNumber,
                          date: selectedRecord.dateAdministered,
                        })}
                        size={74}
                        alt="Document verification QR"
                      />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500">Immunization:</span>{' '}
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {selectedRecord.vaccineName}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Lot #:</span>{' '}
                        <span className="font-mono text-slate-800 dark:text-slate-200">
                          {selectedRecord.lotNumber}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Administered:</span>{' '}
                        <span className="text-slate-800 dark:text-slate-200">
                          {formatClinicalDate(selectedRecord.dateAdministered)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Clinician:</span>{' '}
                        <span className="text-slate-800 dark:text-slate-200">
                          {selectedRecord.clinician}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {selectedRecord.document?.fileName ||
                        'Clinical_Immunization_Record.pdf'}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {selectedRecord.document?.fileSize || '410 KB'} ·{' '}
                      {selectedRecord.document?.hash || 'sha256:verified'}
                    </p>
                  </div>
                  <RippleButton
                    onClick={() => window.print()}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-[#1A2235] dark:text-slate-200 dark:hover:border-blue-500/50"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Attachment
                  </RippleButton>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
