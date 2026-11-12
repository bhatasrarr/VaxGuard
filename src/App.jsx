/**
 * @file App.jsx
 * Root VaxGuard single-page application shell with next-gen glassmorphic
 * ambient mesh backdrop supporting both Dark Mode and Light Mode.
 */

import { CheckCircle2 } from 'lucide-react'
import { VaxGuardProvider } from './context/VaxGuardContext.jsx'
import { useVaxGuard } from './context/useVaxGuard.js'
import SidebarNav from './components/SidebarNav.jsx'
import DashboardHub from './components/DashboardHub.jsx'
import VaccineLedger from './components/VaccineLedger.jsx'
import RecordEntryModule from './components/RecordEntryModule.jsx'
import ProfileExportControl from './components/ProfileExportControl.jsx'
import { REFERENCE_DATE_ISO } from './data/mockHistory.js'
import { formatClinicalDate } from './utils/vaccineLogic.js'

/**
 * Print-only official PDF report sheet rendered cleanly when printing / saving PDF.
 */
function PrintableClinicalReport() {
  const { userProfile, enrichedRecords, analytics } = useVaxGuard()

  return (
    <section className="hidden print:block p-8 text-slate-900">
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
            VaxGuard Personal Immunization Vault
          </p>
          <h1 className="text-2xl font-extrabold">Official Immunization Report</h1>
          <p className="mt-1 text-xs text-slate-600">
            Patient: <strong>{userProfile.fullName}</strong> · DOB:{' '}
            {formatClinicalDate(userProfile.dateOfBirth)} (Age {userProfile.age}) · Blood:{' '}
            {userProfile.bloodType}
          </p>
        </div>
        <div className="text-right font-mono text-xs">
          <p>{userProfile.vaultId}</p>
          <p>Generated: {formatClinicalDate(REFERENCE_DATE_ISO)}</p>
          <p>Immunity Coverage: {analytics.immunityRate}%</p>
        </div>
      </div>

      <table className="mt-6 w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-400">
            <th className="py-2 pr-3">Disease / Vaccine</th>
            <th className="py-2 pr-3">Dose</th>
            <th className="py-2 pr-3">Administered</th>
            <th className="py-2 pr-3">Provider &amp; Lot #</th>
            <th className="py-2">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {enrichedRecords.map((r) => (
            <tr key={r.id}>
              <td className="py-2 pr-3">
                <strong>{r.disease}</strong>
                <div className="text-slate-600">{r.vaccineName}</div>
              </td>
              <td className="py-2 pr-3">{r.doseNumber}</td>
              <td className="py-2 pr-3">{formatClinicalDate(r.dateAdministered)}</td>
              <td className="py-2 pr-3">
                {r.provider} ({r.lotNumber})
              </td>
              <td className="py-2 font-semibold">{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function VaxGuardShell() {
  const { activeView, toast } = useVaxGuard()

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-sky-50 via-indigo-50/60 to-emerald-50/70 text-slate-900 transition-colors dark:from-[#070B14] dark:via-[#0B1020] dark:to-[#07121A] dark:text-slate-100">
      {/* Ambient Colorful Mesh Glows for Glassmorphism Depth */}
      <div className="no-print pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl dark:bg-cyan-500/15" />
        <div className="absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-blue-500/15 blur-3xl dark:bg-indigo-600/15" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/12" />
      </div>

      <SidebarNav />

      <main className="no-print relative z-10 lg:pl-72">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {activeView === 'dashboard' && <DashboardHub />}
          {activeView === 'ledger' && <VaccineLedger />}
          {activeView === 'entry' && <RecordEntryModule />}
          {activeView === 'profile' && <ProfileExportControl />}
        </div>
      </main>

      <PrintableClinicalReport />

      {/* Global Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-emerald-400/50 bg-white/85 px-4 py-3 text-xs font-semibold text-slate-900 shadow-2xl shadow-emerald-500/20 backdrop-blur-xl animate-card-enter dark:border-emerald-400/40 dark:bg-[#131B2E]/90 dark:text-white"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <VaxGuardProvider>
      <VaxGuardShell />
    </VaxGuardProvider>
  )
}
