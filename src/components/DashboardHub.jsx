/**
 * @file DashboardHub.jsx
 * Core Module 1: Enterprise Glassmorphic Analytics Hub.
 * Features refined 1px-bordered backdrop-blur-md glass panels, generous whitespace,
 * strong typographic hierarchy, tactile 3D KPI cards, dual Recharts graphs
 * (Immunization Donut + smooth 10-year Vaccination Timeline Area Chart),
 * and glowing Action Required priority pills.
 */

import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FilePlus2,
  Download,
  CalendarClock,
  TrendingUp,
} from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Sector,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { useVaxGuard } from '../context/useVaxGuard.js'
import { formatClinicalDate } from '../utils/vaccineLogic.js'
import {
  SyringeKpi3DIcon,
  ImmunityShield3DIcon,
  CountdownClock3DIcon,
} from './Icons3D.jsx'
import RippleButton from './RippleButton.jsx'

/**
 * Sleek glassmorphic hover tooltip for Donut Chart.
 */
function DonutTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0]
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-slate-900/90">
      <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.payload.color }}
        />
        {item.name}
      </div>
      <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
        {item.value} {item.value === 1 ? 'disease' : 'diseases'}
      </p>
    </div>
  )
}

/**
 * Sleek glassmorphic hover tooltip for Vaccination Timeline Area Chart.
 */
function TimelineTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null
  const count = payload[0].value
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-slate-900/90">
      <p className="font-semibold text-slate-900 dark:text-white">Year {label}</p>
      <p className="mt-1 font-mono text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
        {count} {count === 1 ? 'dose administered' : 'doses administered'}
      </p>
    </div>
  )
}

/**
 * Renders each Pie donut slice using its glowing SVG linearGradient definition.
 */
function renderDonutSector(props) {
  const gradId = props.payload?.gradientId
  return (
    <Sector
      {...props}
      fill={gradId ? `url(#${gradId})` : props.payload?.color || props.fill}
    />
  )
}

export default function DashboardHub() {
  const { userProfile, analytics, navigateTo, theme } = useVaxGuard()

  const firstName = userProfile.fullName.split(' ')[0]
  const axisTickColor = theme === 'dark' ? '#64748B' : '#64748B'
  const gridStroke =
    theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.07)'

  return (
    <div className="space-y-8">
      {/* Glassmorphic Hero Welcome Banner */}
      <section className="animate-card-enter relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/75 p-7 sm:p-9 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-xl dark:shadow-black/20">
        <div className="pointer-events-none absolute -right-14 -top-16 h-64 w-64 rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-emerald-400/15 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Personal Health Vault Verified · {userProfile.vaultId}
            </div>

            <h1 className="mt-3.5 bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 bg-clip-text font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-transparent dark:from-cyan-300 dark:via-blue-400 dark:to-emerald-300">
              Welcome back, {firstName}
            </h1>

            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Your longitudinal immunization vault records{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {analytics.totalVaccines} verified doses
              </span>{' '}
              spanning childhood protection through recent seasonal boosters. Primary care:{' '}
              <span className="font-semibold text-blue-600 dark:text-cyan-300">
                {userProfile.primaryPhysician}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <RippleButton
              onClick={() => navigateTo('entry')}
              className="rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25"
            >
              <FilePlus2 className="h-4 w-4" />
              Log New Dose
            </RippleButton>
            <RippleButton
              onClick={() => navigateTo('profile')}
              className="rounded-xl border border-slate-200/80 bg-white/70 px-5 py-3 text-sm font-semibold text-slate-800 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
            >
              <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Export Vault
            </RippleButton>
          </div>
        </div>
      </section>

      {/* Tactile 3D-Icon Glassmorphic KPI Cards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* KPI 1: Total Vaccines */}
        <div
          style={{ animationDelay: '60ms' }}
          className="animate-card-enter relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/75 p-6 sm:p-7 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-500/15 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Vaccines
            </span>
            <SyringeKpi3DIcon className="h-12 w-12 shrink-0" />
          </div>
          <div className="relative mt-4 flex items-baseline gap-2.5">
            <span className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {analytics.totalVaccines}
            </span>
            <span className="text-xs text-slate-500">verified doses</span>
          </div>
          <p className="relative mt-2.5 text-xs text-slate-500">
            Covering{' '}
            <strong className="font-semibold text-slate-700 dark:text-slate-200">
              {analytics.totalDiseases}
            </strong>{' '}
            tracked infectious diseases
          </p>
        </div>

        {/* KPI 2: Fully Immunized Diseases */}
        <div
          style={{ animationDelay: '120ms' }}
          className="animate-card-enter relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/75 p-6 sm:p-7 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/15 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Fully Immunized
            </span>
            <ImmunityShield3DIcon className="h-12 w-12 shrink-0" />
          </div>
          <div className="relative mt-4 flex items-baseline gap-2.5">
            <span className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {analytics.fullyImmunizedDiseases}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              of {analytics.totalDiseases} diseases ({analytics.immunityRate}%)
            </span>
          </div>
          <div className="relative mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-500 transition-all duration-700"
              style={{ width: `${analytics.immunityRate}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Upcoming Doses */}
        <div
          style={{ animationDelay: '180ms' }}
          className="animate-card-enter relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/75 p-6 sm:p-7 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-500/15 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Upcoming Doses
            </span>
            <CountdownClock3DIcon className="h-12 w-12 shrink-0" />
          </div>
          <div className="relative mt-4 flex items-baseline gap-2.5">
            <span className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {analytics.upcomingDosesCount}
            </span>
            <span className="text-xs text-slate-500">booster actions</span>
          </div>
          <div className="relative mt-2.5 flex items-center gap-3 text-xs font-semibold">
            <span className="text-rose-600 dark:text-rose-400">
              {analytics.overdueCount} Overdue
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-amber-600 dark:text-amber-300">
              {analytics.dueSoonCount} Due Soon
            </span>
          </div>
        </div>
      </section>

      {/* Dual Recharts Analytics Row: Immunization Donut + 10-Year Vaccination Timeline */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Chart 1: Immunization Status Donut Chart */}
        <div
          style={{ animationDelay: '220ms' }}
          className="animate-card-enter flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200/70 bg-white/75 p-7 sm:p-8 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20 xl:col-span-5"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Immunization Status
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Completed protection vs. pending due or overdue boosters
            </p>
          </div>

          <div className="relative my-4 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height={256}>
              <PieChart>
                <defs>
                  <linearGradient id="vgDonutEmerald" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                  <linearGradient id="vgDonutAmber" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#F97316" />
                  </linearGradient>
                  <linearGradient id="vgDonutRose" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FB7185" />
                    <stop offset="100%" stopColor="#E11D48" />
                  </linearGradient>
                </defs>
                <Pie
                  data={analytics.donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={66}
                  outerRadius={96}
                  paddingAngle={5}
                  cornerRadius={6}
                  stroke="none"
                  shape={renderDonutSector}
                />
                <Tooltip content={<DonutTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Centered Donut Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="bg-gradient-to-r from-cyan-500 to-emerald-500 bg-clip-text font-display text-3xl font-extrabold text-transparent dark:from-cyan-300 dark:to-emerald-300">
                {analytics.immunityRate}%
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Protected
              </span>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-200/70 pt-4 dark:border-white/10">
            {analytics.donutData.map((slice) => (
              <div
                key={slice.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: slice.color,
                      boxShadow: `0 0 8px ${slice.color}`,
                    }}
                  />
                  {slice.name}
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {slice.value} / {analytics.totalDiseases}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: 10-Year Vaccination Timeline Smooth Area Chart */}
        <div
          style={{ animationDelay: '260ms' }}
          className="animate-card-enter flex min-w-0 flex-col justify-between rounded-3xl border border-slate-200/70 bg-white/75 p-7 sm:p-8 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20 xl:col-span-7"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-cyan-500 dark:text-cyan-400" />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Vaccination Timeline
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Doses administered annually across the last 10 years (2017–2026)
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
              10-Year Trajectory
            </span>
          </div>

          <div className="my-4 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height={256}>
              <AreaChart
                data={analytics.timelineData}
                margin={{ top: 12, right: 14, left: -18, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="vgTimelineStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06B6D4" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                  <linearGradient id="vgTimelineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity={0.45} />
                    <stop offset="55%" stopColor="#10B981" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  stroke={gridStroke}
                  vertical={false}
                />
                <XAxis
                  dataKey="year"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<TimelineTooltip />} />
                <Area
                  type="monotone"
                  dataKey="doses"
                  stroke="url(#vgTimelineStroke)"
                  strokeWidth={3}
                  fill="url(#vgTimelineFill)"
                  activeDot={{
                    r: 6,
                    fill: '#10B981',
                    stroke: '#FFFFFF',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-4 text-[11px] text-slate-500 dark:border-white/10">
            <span>
              Peak coverage years include primary COVID-19 series (2021) &amp; 2025 triple-protection window.
            </span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              Live Sync Enabled
            </span>
          </div>
        </div>
      </section>

      {/* Action Required Widget with Refined Glassmorphism & Glowing Badges */}
      <section
        style={{ animationDelay: '300ms' }}
        className="animate-card-enter rounded-3xl border border-slate-200/70 bg-white/75 p-7 sm:p-8 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
      >
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Action Required
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Next-due dates calculated dynamically from each previous dose date &amp; clinical interval
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('ledger')}
            className="text-xs font-semibold text-blue-600 transition-all duration-200 hover:scale-[1.02] hover:text-blue-500 dark:text-cyan-400 dark:hover:text-cyan-300"
          >
            Inspect Full Ledger →
          </button>
        </div>

        {analytics.actionQueue.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5 text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
            <span>
              All tracked immunizations are current. Zero overdue or imminent booster doses.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {analytics.actionQueue.map((item) => {
              const isOverdue = item.status === 'Overdue'
              const deltaText =
                item.daysDelta < 0
                  ? `${Math.abs(item.daysDelta)} days overdue`
                  : item.daysDelta === 0
                    ? 'Due today'
                    : `Due in ${item.daysDelta} days`

              return (
                <div
                  key={item.disease}
                  className="rounded-2xl border border-slate-200/80 bg-white/60 p-5 backdrop-blur-md transition-all duration-200 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/[0.07]"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {item.disease}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                            isOverdue
                              ? 'bg-rose-600 text-white shadow-[0_0_16px_rgba(244,63,94,0.6)]'
                              : 'bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(245,158,11,0.55)]'
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {item.status} · {deltaText}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Next Dose:{' '}
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {item.nextDoseLabel}
                        </strong>{' '}
                        ({item.recommendedVaccine})
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                          Prev Dose:{' '}
                          <strong className="text-slate-700 dark:text-slate-300">
                            {formatClinicalDate(item.previousDoseDate)}
                          </strong>
                        </span>
                        {item.intervalDays && (
                          <span className="font-mono">
                            +{item.intervalDays}d → Due{' '}
                            <strong className="text-slate-700 dark:text-slate-300">
                              {formatClinicalDate(item.nextDueDate)}
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>

                    <RippleButton
                      onClick={() =>
                        navigateTo('entry', {
                          prefillEntry: {
                            disease: item.disease,
                            vaccineName: item.recommendedVaccine,
                            doseNumber: item.nextDoseLabel,
                            doseIndex: item.completedCount + 1,
                          },
                        })
                      }
                      className="shrink-0 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20"
                    >
                      Log Dose
                      <ArrowRight className="h-3.5 w-3.5" />
                    </RippleButton>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
