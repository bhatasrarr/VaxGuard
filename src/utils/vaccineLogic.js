/**
 * @file vaccineLogic.js
 * Pure clinical logic for calculating next-due booster dates from previous dose timestamps,
 * evaluating disease immunity statuses ("Protected", "Due Soon", "Overdue"),
 * aggregating dashboard analytics, and exporting CSV ledgers.
 */

import { DISEASE_RULES, REFERENCE_DATE_ISO } from '../data/mockHistory.js'

/**
 * Adds a given number of calendar days to an ISO date string (YYYY-MM-DD).
 * Uses UTC midnight math to prevent daylight-saving drift across timezones.
 *
 * @param {string} isoDate - Base date in YYYY-MM-DD format.
 * @param {number} days - Number of days to add.
 * @returns {string} Resulting ISO date (YYYY-MM-DD).
 */
export function addDaysIso(isoDate, days) {
  if (!isoDate || typeof days !== 'number') return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  const utc = Date.UTC(y, m - 1, d) + days * 86_400_000
  return new Date(utc).toISOString().slice(0, 10)
}

/**
 * Computes signed day difference from REFERENCE_DATE_ISO to targetIso.
 * Negative values indicate days overdue; positive values indicate days remaining.
 *
 * @param {string} targetIso - Target date in YYYY-MM-DD format.
 * @param {string} [referenceIso=REFERENCE_DATE_ISO] - Reference anchor date.
 * @returns {number|null} Signed day delta or null if invalid.
 */
export function daysBetweenIso(targetIso, referenceIso = REFERENCE_DATE_ISO) {
  if (!targetIso || !referenceIso) return null
  const [ty, tm, td] = targetIso.split('-').map(Number)
  const [ry, rm, rd] = referenceIso.split('-').map(Number)
  if (!ty || !ry) return null
  const tUtc = Date.UTC(ty, tm - 1, td)
  const rUtc = Date.UTC(ry, rm - 1, rd)
  return Math.round((tUtc - rUtc) / 86_400_000)
}

/**
 * Formats YYYY-MM-DD into a human-friendly clinical display date (e.g., "Nov 11, 2026").
 *
 * @param {string} isoDate - ISO date string.
 * @returns {string} Formatted date.
 */
export function formatClinicalDate(isoDate) {
  if (!isoDate) return '—'
  const parsed = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/**
 * Evaluates immunity status and dynamic next-due date for every disease tracked in DISEASE_RULES.
 *
 * @param {Array} records - Current array of administered vaccine records.
 * @param {string} [referenceIso=REFERENCE_DATE_ISO] - Reference date for evaluation.
 * @returns {Array} Array of disease summary evaluations sorted by urgency.
 */
export function evaluateDiseaseStatuses(records, referenceIso = REFERENCE_DATE_ISO) {
  const byDisease = new Map()
  for (const rec of records) {
    if (!byDisease.has(rec.disease)) byDisease.set(rec.disease, [])
    byDisease.get(rec.disease).push(rec)
  }

  const evaluations = Object.entries(DISEASE_RULES).map(([disease, rule]) => {
    const diseaseRecords = [...(byDisease.get(disease) || [])].sort((a, b) =>
      a.dateAdministered.localeCompare(b.dateAdministered)
    )

    const latestRecord = diseaseRecords[diseaseRecords.length - 1] || null
    const maxDoseIndex = diseaseRecords.reduce(
      (max, r) => Math.max(max, Number(r.doseIndex) || 1),
      0
    )
    const completedCount = Math.max(diseaseRecords.length, maxDoseIndex)

    // Case 1: No doses recorded yet for a tracked disease
    if (!latestRecord) {
      return {
        disease,
        category: rule.category,
        status: 'Overdue',
        latestRecordId: null,
        previousDoseDate: null,
        intervalDays: rule.intervalDays,
        nextDueDate: referenceIso,
        daysDelta: 0,
        nextDoseLabel:
          rule.requiredSeriesDoses > 1
            ? `Dose 1 of ${rule.requiredSeriesDoses}`
            : 'Initial Immunization',
        recommendedVaccine: rule.recommendedVaccine,
        clinicalNote: rule.clinicalNote,
        completedCount: 0,
        requiredSeriesDoses: rule.requiredSeriesDoses,
      }
    }

    // Case 2: Lifelong fixed series (intervalDays === null)
    if (rule.intervalDays === null) {
      const seriesDone = completedCount >= rule.requiredSeriesDoses
      if (seriesDone) {
        return {
          disease,
          category: rule.category,
          status: 'Protected',
          latestRecordId: latestRecord.id,
          previousDoseDate: latestRecord.dateAdministered,
          intervalDays: null,
          nextDueDate: null,
          daysDelta: null,
          nextDoseLabel: 'Lifetime Series Complete',
          recommendedVaccine: rule.recommendedVaccine,
          clinicalNote: rule.clinicalNote,
          completedCount,
          requiredSeriesDoses: rule.requiredSeriesDoses,
        }
      }

      // Incomplete fixed series defaults to 180-day follow-up interval
      const nextDueDate = addDaysIso(latestRecord.dateAdministered, 180)
      const delta = daysBetweenIso(nextDueDate, referenceIso)
      const status =
        delta < 0 ? 'Overdue' : delta <= rule.dueSoonWindowDays ? 'Due Soon' : 'Protected'

      return {
        disease,
        category: rule.category,
        status,
        latestRecordId: latestRecord.id,
        previousDoseDate: latestRecord.dateAdministered,
        intervalDays: 180,
        nextDueDate,
        daysDelta: delta,
        nextDoseLabel: `Dose ${completedCount + 1} of ${rule.requiredSeriesDoses}`,
        recommendedVaccine: rule.recommendedVaccine,
        clinicalNote: rule.clinicalNote,
        completedCount,
        requiredSeriesDoses: rule.requiredSeriesDoses,
      }
    }

    // Case 3: Multi-dose series with defined interval (e.g., HPV-9 2-dose adult series)
    if (rule.requiredSeriesDoses > 1 && completedCount >= rule.requiredSeriesDoses) {
      return {
        disease,
        category: rule.category,
        status: 'Protected',
        latestRecordId: latestRecord.id,
        previousDoseDate: latestRecord.dateAdministered,
        intervalDays: rule.intervalDays,
        nextDueDate: null,
        daysDelta: null,
        nextDoseLabel: 'Series Complete',
        recommendedVaccine: rule.recommendedVaccine,
        clinicalNote: rule.clinicalNote,
        completedCount,
        requiredSeriesDoses: rule.requiredSeriesDoses,
      }
    }

    // Case 4: Recurring booster or pending interval-based dose
    const nextDueDate = addDaysIso(latestRecord.dateAdministered, rule.intervalDays)
    const delta = daysBetweenIso(nextDueDate, referenceIso)

    let status = 'Protected'
    if (delta !== null) {
      if (delta < 0) status = 'Overdue'
      else if (delta <= rule.dueSoonWindowDays) status = 'Due Soon'
    }

    const nextDoseLabel =
      rule.requiredSeriesDoses > 1
        ? `Dose ${Math.min(completedCount + 1, rule.requiredSeriesDoses)} of ${rule.requiredSeriesDoses}`
        : rule.intervalDays >= 3650
          ? '10-Year Booster'
          : 'Annual Booster'

    return {
      disease,
      category: rule.category,
      status,
      latestRecordId: latestRecord.id,
      previousDoseDate: latestRecord.dateAdministered,
      intervalDays: rule.intervalDays,
      nextDueDate,
      daysDelta: delta,
      nextDoseLabel,
      recommendedVaccine: rule.recommendedVaccine,
      clinicalNote: rule.clinicalNote,
      completedCount,
      requiredSeriesDoses: rule.requiredSeriesDoses,
    }
  })

  return evaluations
}

/**
 * Attaches live computed `status`, `nextDueDate`, and `daysDelta` to each ledger row.
 * Historical doses superseded by a newer dose in the same disease remain "Protected";
 * the latest dose reflects the disease's current immunity status.
 *
 * @param {Array} records - Raw vaccination records.
 * @param {string} [referenceIso=REFERENCE_DATE_ISO] - Reference date.
 * @returns {Array} Enriched records ready for table display, sorting, and inspection.
 */
export function enrichRecordsWithStatus(records, referenceIso = REFERENCE_DATE_ISO) {
  const evaluations = evaluateDiseaseStatuses(records, referenceIso)
  const evalByDisease = new Map(evaluations.map((e) => [e.disease, e]))

  return records.map((rec) => {
    const ev = evalByDisease.get(rec.disease)
    if (!ev) {
      return {
        ...rec,
        status: 'Protected',
        nextDueDate: null,
        daysDelta: null,
      }
    }

    const isLatestForDisease = ev.latestRecordId === rec.id
    return {
      ...rec,
      status: isLatestForDisease ? ev.status : 'Protected',
      nextDueDate: isLatestForDisease ? ev.nextDueDate : null,
      daysDelta: isLatestForDisease ? ev.daysDelta : null,
      intervalDays: ev.intervalDays,
    }
  })
}

/**
 * Computes high-level Analytics Hub KPIs, Recharts Donut dataset, and Action Required queue.
 *
 * @param {Array} records - Current array of immunization records.
 * @param {string} [referenceIso=REFERENCE_DATE_ISO] - Reference date.
 * @returns {Object} Dashboard analytics summary.
 */
export function computeDashboardAnalytics(records, referenceIso = REFERENCE_DATE_ISO) {
  const evaluations = evaluateDiseaseStatuses(records, referenceIso)
  const protectedList = evaluations.filter((e) => e.status === 'Protected')
  const dueSoonList = evaluations.filter((e) => e.status === 'Due Soon')
  const overdueList = evaluations.filter((e) => e.status === 'Overdue')

  const pendingCount = dueSoonList.length + overdueList.length
  const totalDiseases = evaluations.length
  const immunityRate =
    totalDiseases > 0 ? Math.round((protectedList.length / totalDiseases) * 100) : 0

  // Sort Action Required queue: Overdue first (most urgent), then Due Soon (nearest deadline)
  const actionQueue = [...overdueList, ...dueSoonList].sort((a, b) => {
    const da = a.daysDelta ?? 0
    const db = b.daysDelta ?? 0
    return da - db
  })

  const donutData = [
    {
      name: 'Completed (Protected)',
      value: protectedList.length,
      color: '#10B981',
      gradientId: 'vgDonutEmerald',
    },
    {
      name: 'Pending (Due Soon)',
      value: dueSoonList.length,
      color: '#F59E0B',
      gradientId: 'vgDonutAmber',
    },
    {
      name: 'Pending (Overdue)',
      value: overdueList.length,
      color: '#F43F5E',
      gradientId: 'vgDonutRose',
    },
  ].filter((slice) => slice.value > 0)

  const timelineData = buildYearlyTimeline(records, referenceIso, 10)

  return {
    totalVaccines: records.length,
    totalDiseases,
    fullyImmunizedDiseases: protectedList.length,
    upcomingDosesCount: pendingCount,
    dueSoonCount: dueSoonList.length,
    overdueCount: overdueList.length,
    immunityRate,
    actionQueue,
    donutData,
    timelineData,
    evaluations,
  }
}

/**
 * Aggregates administered vaccine doses per calendar year over the last N years
 * for the Analytics Hub "Vaccination Timeline" Area Chart.
 *
 * @param {Array} records - Immunization records.
 * @param {string} [referenceIso=REFERENCE_DATE_ISO] - Reference end year anchor.
 * @param {number} [yearsCount=10] - Number of trailing years to include.
 * @returns {Array<{year: string, doses: number}>} Yearly dose counts.
 */
export function buildYearlyTimeline(
  records,
  referenceIso = REFERENCE_DATE_ISO,
  yearsCount = 10
) {
  const endYear = Number(String(referenceIso).slice(0, 4)) || 2026
  const startYear = endYear - yearsCount + 1

  const countsByYear = new Map()
  for (let y = startYear; y <= endYear; y++) {
    countsByYear.set(String(y), 0)
  }

  for (const rec of records) {
    const yr = String(rec.dateAdministered || '').slice(0, 4)
    if (countsByYear.has(yr)) {
      countsByYear.set(yr, countsByYear.get(yr) + 1)
    }
  }

  return Array.from(countsByYear.entries()).map(([year, doses]) => ({
    year,
    doses,
  }))
}

/**
 * Builds an RFC-4180 compliant CSV string from enriched immunization records.
 *
 * @param {Array} enrichedRecords - Enriched vaccination ledger rows.
 * @returns {string} UTF-8 CSV payload.
 */
export function buildRecordsCsv(enrichedRecords) {
  const headers = [
    'Record ID',
    'Disease / Target',
    'Vaccine Name',
    'Manufacturer',
    'Dose Number',
    'Date Administered',
    'Healthcare Provider',
    'Clinician',
    'Lot / Batch Number',
    'Status',
    'Next Due Date',
    'Attachment ID',
  ]

  const escapeCsv = (val) => {
    const str = String(val ?? '')
    return `"${str.replaceAll('"', '""')}"`
  }

  const rows = enrichedRecords.map((r) => [
    r.id,
    r.disease,
    r.vaccineName,
    r.manufacturer,
    r.doseNumber,
    r.dateAdministered,
    r.provider,
    r.clinician,
    r.lotNumber,
    r.status,
    r.nextDueDate || 'Series Complete',
    r.document?.verifiedId || 'N/A',
  ])

  return [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n')
}

export const STATUS_BADGE_MAP = {
  Protected: {
    pillClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
  },
  'Due Soon': {
    pillClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
  },
  Overdue: {
    pillClass:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30',
    dotClass: 'bg-rose-500 dark:bg-rose-400',
  },
}

