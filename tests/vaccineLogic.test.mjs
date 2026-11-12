import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DISEASE_RULES,
  INITIAL_VACCINE_RECORDS,
  REFERENCE_DATE_ISO,
} from '../src/data/mockHistory.js'
import {
  addDaysIso,
  buildRecordsCsv,
  buildYearlyTimeline,
  computeDashboardAnalytics,
  daysBetweenIso,
  enrichRecordsWithStatus,
  evaluateDiseaseStatuses,
  formatClinicalDate,
} from '../src/utils/vaccineLogic.js'

test('date helper arithmetic computes intervals and deltas accurately', () => {
  assert.equal(addDaysIso('2025-11-24', 365), '2026-11-24')
  assert.equal(daysBetweenIso('2026-11-24', REFERENCE_DATE_ISO), 13)
  assert.equal(daysBetweenIso('2026-09-10', REFERENCE_DATE_ISO), -62)
  assert.match(formatClinicalDate(REFERENCE_DATE_ISO), /Nov 11, 2026/)
})

test('mock 25-year-old history evaluates Protected, Due Soon, and Overdue accurately', () => {
  const evaluations = evaluateDiseaseStatuses(INITIAL_VACCINE_RECORDS, REFERENCE_DATE_ISO)
  const byDisease = new Map(evaluations.map((e) => [e.disease, e]))

  assert.equal(byDisease.get('MMR (Measles, Mumps, Rubella)')?.status, 'Protected')
  assert.equal(byDisease.get('Polio (Poliomyelitis IPV)')?.status, 'Protected')
  assert.equal(byDisease.get('Hepatitis B')?.status, 'Protected')
  assert.equal(byDisease.get('Varicella (Chickenpox)')?.status, 'Protected')
  assert.equal(byDisease.get('Meningococcal (MenACWY)')?.status, 'Protected')

  // Flu shot 2025-11-24 + 365d = 2026-11-24 (13 days away -> Due Soon)
  assert.equal(byDisease.get('Influenza (Seasonal Flu)')?.status, 'Due Soon')
  assert.equal(byDisease.get('Influenza (Seasonal Flu)')?.nextDueDate, '2026-11-24')

  // Tdap 2016-12-05 + 3650d = 2026-12-02 (21 days away -> Due Soon)
  assert.equal(byDisease.get('Tdap (Tetanus, Diphtheria, Pertussis)')?.status, 'Due Soon')

  // COVID-19 2025-09-10 + 365d = 2026-09-10 (Overdue)
  assert.equal(byDisease.get('COVID-19 (SARS-CoV-2)')?.status, 'Overdue')

  // HPV-9 Dose 1 2025-11-15 + 180d = 2026-05-14 (Overdue)
  assert.equal(byDisease.get('HPV (Human Papillomavirus)')?.status, 'Overdue')
})

test('logging a new dose dynamically flips an Overdue disease back to Protected', () => {
  const updatedRecords = [
    {
      id: 'rec-new-hpv',
      disease: 'HPV (Human Papillomavirus)',
      vaccineName: 'Gardasil 9 (9-Valent)',
      manufacturer: 'Merck & Co.',
      doseNumber: 'Dose 2 of 2',
      doseIndex: 2,
      dateAdministered: REFERENCE_DATE_ISO,
      provider: 'Pacific Preventive Care Clinic',
      clinician: 'Dr. Elena Vance, MD',
      lotNumber: 'GRD9-2611Z',
      injectionSite: 'Right Deltoid',
      notes: 'Completed series.',
      document: { verifiedId: 'DOC-TEST-1' },
    },
    ...INITIAL_VACCINE_RECORDS,
  ]

  const analytics = computeDashboardAnalytics(updatedRecords, REFERENCE_DATE_ISO)
  assert.equal(analytics.totalVaccines, INITIAL_VACCINE_RECORDS.length + 1)
  assert.equal(analytics.fullyImmunizedDiseases, 6)
  assert.equal(analytics.upcomingDosesCount, 3)
  assert.equal(analytics.totalDiseases, Object.keys(DISEASE_RULES).length)
})

test('enrichRecordsWithStatus and buildRecordsCsv export valid CSV rows', () => {
  const enriched = enrichRecordsWithStatus(INITIAL_VACCINE_RECORDS, REFERENCE_DATE_ISO)
  assert.equal(enriched.length, INITIAL_VACCINE_RECORDS.length)

  const csv = buildRecordsCsv(enriched)
  const lines = csv.split('\r\n')
  assert.equal(lines.length, enriched.length + 1)
  assert.match(lines[0], /"Disease \/ Target","Vaccine Name"/)
})

test('buildYearlyTimeline aggregates 10-year dose counts accurately', () => {
  const timeline = buildYearlyTimeline(INITIAL_VACCINE_RECORDS, REFERENCE_DATE_ISO, 10)
  assert.equal(timeline.length, 10)
  assert.equal(timeline[0].year, '2017')
  assert.equal(timeline[timeline.length - 1].year, '2026')
  const year2025 = timeline.find((t) => t.year === '2025')
  assert.equal(year2025?.doses, 3)
})

