/**
 * @file RecordEntryModule.jsx
 * Core Module 3: Secure Entry & Upload Module.
 * Provides a validated 3-step clinical stepper for recording new immunizations
 * and an interactive drag-and-drop scanner zone with an animated upload progress
 * bar and verified success state supporting Light & Dark modes.
 */

import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  UploadCloud,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { DISEASE_RULES, REFERENCE_DATE_ISO } from '../data/mockHistory.js'
import { useVaxGuard } from '../context/useVaxGuard.js'
import RippleButton from './RippleButton.jsx'

const STEP_LABELS = [
  { num: 1, title: 'Vaccine & Dose' },
  { num: 2, title: 'Provider & Lot' },
  { num: 3, title: 'Scan & Verify' },
]

export default function RecordEntryModule() {
  const { prefillEntry, addRecord, navigateTo } = useVaxGuard()

  const diseaseList = Object.keys(DISEASE_RULES)
  const [step, setStep] = useState(1)

  // Step 1 fields
  const [disease, setDisease] = useState(prefillEntry?.disease || diseaseList[0])
  const [vaccineName, setVaccineName] = useState(
    prefillEntry?.vaccineName || DISEASE_RULES[diseaseList[0]].recommendedVaccine
  )
  const [manufacturer, setManufacturer] = useState('GSK / Pfizer-BioNTech')
  const [doseNumber, setDoseNumber] = useState(
    prefillEntry?.doseNumber || '2026–27 Annual Booster'
  )
  const [doseIndex, setDoseIndex] = useState(prefillEntry?.doseIndex || 1)
  const [dateAdministered, setDateAdministered] = useState(REFERENCE_DATE_ISO)

  // Step 2 fields
  const [provider, setProvider] = useState('Pacific Preventive Care Clinic')
  const [clinician, setClinician] = useState('Dr. Elena Vance, MD')
  const [lotNumber, setLotNumber] = useState('')
  const [injectionSite, setInjectionSite] = useState('Left Deltoid')
  const [notes, setNotes] = useState('')

  // Step 3 upload state
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('idle') // 'idle' | 'uploading' | 'done'
  const [uploadProgress, setUploadProgress] = useState(0)
  const [attachedDoc, setAttachedDoc] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const fileInputRef = useRef(null)
  const progressTimerRef = useRef(null)

  // Sync if user navigated here from Action Required widget
  useEffect(() => {
    if (prefillEntry) {
      setDisease(prefillEntry.disease)
      setVaccineName(prefillEntry.vaccineName)
      setDoseNumber(prefillEntry.doseNumber)
      setDoseIndex(prefillEntry.doseIndex || 1)
      setStep(1)
    }
  }, [prefillEntry])

  useEffect(() => {
    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current)
    }
  }, [])

  const handleDiseaseChange = (nextDisease) => {
    setDisease(nextDisease)
    const rule = DISEASE_RULES[nextDisease]
    if (rule) {
      setVaccineName(rule.recommendedVaccine)
    }
  }

  /**
   * Simulates an encrypted scan & upload progress pipeline (0% -> 100%)
   * without nested setState calls inside state updater functions.
   */
  const startMockUpload = (fileMeta) => {
    if (progressTimerRef.current) clearInterval(progressTimerRef.current)
    setErrorMsg('')
    let progress = 8
    setUploadStatus('uploading')
    setUploadProgress(progress)

    progressTimerRef.current = setInterval(() => {
      progress = Math.min(100, progress + Math.floor(Math.random() * 18) + 14)
      setUploadProgress(progress)

      if (progress >= 100) {
        clearInterval(progressTimerRef.current)
        progressTimerRef.current = null
        setUploadStatus('done')
        setAttachedDoc(fileMeta)
      }
    }, 110)
  }

  const processSelectedFile = (file) => {
    if (!file) return
    const sizeKb = Math.max(12, Math.round(file.size / 1024))
    const sizeLabel =
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(2)} MB` : `${sizeKb} KB`
    const randomHex = Math.random().toString(16).slice(2, 10)

    const finish = (previewUrl = null) => {
      startMockUpload({
        fileName: file.name,
        fileSize: sizeLabel,
        uploadedAt: REFERENCE_DATE_ISO,
        verifiedId: `DOC-${Date.now().toString().slice(-6)}`,
        hash: `sha256:${randomHex}...9f4a`,
        previewUrl,
      })
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => finish(reader.result)
      reader.readAsDataURL(file)
    } else {
      finish(null)
    }
  }

  const handleSimulateSampleScan = () => {
    const slug = disease.split(' ')[0].replace(/[^a-zA-Z0-9]/g, '')
    const randomHex = Math.random().toString(16).slice(2, 10)
    startMockUpload({
      fileName: `Scanned_${slug}_Card_${REFERENCE_DATE_ISO}.pdf`,
      fileSize: '468 KB',
      uploadedAt: REFERENCE_DATE_ISO,
      verifiedId: `DOC-${Date.now().toString().slice(-6)}`,
      hash: `sha256:${randomHex}...e31b`,
      previewUrl: null,
    })
  }

  const validateAndNext = () => {
    setErrorMsg('')
    if (step === 1) {
      if (!vaccineName.trim() || !doseNumber.trim() || !dateAdministered) {
        setErrorMsg(
          'Please complete vaccine name, dose designation, and date administered.'
        )
        return
      }
      setStep(2)
      return
    }
    if (step === 2) {
      if (!provider.trim() || !lotNumber.trim()) {
        setErrorMsg(
          'Please provide the healthcare provider and vaccine lot/batch number.'
        )
        return
      }
      setStep(3)
    }
  }

  const handleSubmitVault = (e) => {
    e.preventDefault()
    if (uploadStatus !== 'done' || !attachedDoc) {
      setErrorMsg('Please attach or scan a verification document before saving.')
      return
    }

    addRecord({
      disease,
      vaccineName: vaccineName.trim(),
      manufacturer: manufacturer.trim() || 'Verified Manufacturer',
      doseNumber: doseNumber.trim(),
      doseIndex: Number(doseIndex) || 1,
      dateAdministered,
      provider: provider.trim(),
      clinician: clinician.trim() || 'Attending Clinician',
      lotNumber: lotNumber.trim().toUpperCase(),
      injectionSite,
      notes: notes.trim() || 'Logged and verified via VaxGuard Secure Entry.',
      document: attachedDoc,
    })

    navigateTo('ledger')
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-[#0B0F19] dark:text-white dark:focus:bg-[#0B0F19]'

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <div className="animate-card-enter">
        <h1 className="bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 bg-clip-text font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent dark:from-pink-400 dark:via-purple-400 dark:to-cyan-300">
          Secure Entry &amp; Document Scanner
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Log a new vaccination dose and attach a scanned immunization slip with checksum verification
        </p>
      </div>

      {/* Multi-Step Stepper Header */}
      <div
        style={{ animationDelay: '60ms' }}
        className="animate-card-enter rounded-3xl border border-slate-200/70 bg-white/75 p-6 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
      >
        <div className="grid grid-cols-3 gap-3">
          {STEP_LABELS.map((item) => {
            const isCurrent = step === item.num
            const isCompleted = step > item.num
            return (
              <div
                key={item.num}
                className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                  isCurrent
                    ? 'border-blue-300 bg-blue-50 dark:border-blue-500/60 dark:bg-blue-500/10'
                    : isCompleted
                      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0F1523]'
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isCurrent
                      ? 'bg-blue-600 text-white'
                      : isCompleted
                        ? 'bg-emerald-500 text-white dark:text-slate-950'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : item.num}
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Step {item.num}
                  </span>
                  <span className="block truncate text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Content Card */}
      <form
        onSubmit={handleSubmitVault}
        style={{ animationDelay: '120ms' }}
        className="animate-card-enter space-y-6 rounded-3xl border border-slate-200/70 bg-white/75 p-7 sm:p-8 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-800/50 dark:shadow-lg dark:shadow-black/20"
      >
        {errorMsg && (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            {errorMsg}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="entry-disease"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Target Disease / Series *
                </label>
                <select
                  id="entry-disease"
                  value={disease}
                  onChange={(e) => handleDiseaseChange(e.target.value)}
                  className={inputClass}
                >
                  {diseaseList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="entry-vaccine-name"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Vaccine Product Name *
                </label>
                <input
                  id="entry-vaccine-name"
                  type="text"
                  required
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="entry-dose-label"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Dose Designation *
                </label>
                <input
                  id="entry-dose-label"
                  type="text"
                  required
                  value={doseNumber}
                  onChange={(e) => setDoseNumber(e.target.value)}
                  placeholder="e.g., Dose 2 of 2"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="entry-dose-index"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Dose Sequence #
                </label>
                <input
                  id="entry-dose-index"
                  type="number"
                  min={1}
                  max={10}
                  value={doseIndex}
                  onChange={(e) => setDoseIndex(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="entry-date"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Date Administered *
                </label>
                <input
                  id="entry-date"
                  type="date"
                  required
                  max={REFERENCE_DATE_ISO}
                  value={dateAdministered}
                  onChange={(e) => setDateAdministered(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-slate-700 dark:border-blue-500/20 dark:bg-blue-500/5 dark:text-slate-300">
              <strong className="text-blue-700 dark:text-blue-300">
                Clinical Rule:
              </strong>{' '}
              {DISEASE_RULES[disease]?.clinicalNote}
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="entry-provider"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Healthcare Provider / Clinic *
                </label>
                <input
                  id="entry-provider"
                  type="text"
                  required
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  placeholder="e.g., Pacific Preventive Care Clinic"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="entry-clinician"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Administering Clinician
                </label>
                <input
                  id="entry-clinician"
                  type="text"
                  value={clinician}
                  onChange={(e) => setClinician(e.target.value)}
                  placeholder="e.g., Dr. Elena Vance, MD"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="entry-lot"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Lot / Batch Number *
                </label>
                <input
                  id="entry-lot"
                  type="text"
                  required
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  placeholder="e.g., FLU-2691X"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label
                  htmlFor="entry-manufacturer"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Manufacturer
                </label>
                <input
                  id="entry-manufacturer"
                  type="text"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="entry-site"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Anatomical Injection Site
                </label>
                <select
                  id="entry-site"
                  value={injectionSite}
                  onChange={(e) => setInjectionSite(e.target.value)}
                  className={inputClass}
                >
                  <option>Left Deltoid</option>
                  <option>Right Deltoid</option>
                  <option>Left Anterolateral Thigh</option>
                  <option>Right Anterolateral Thigh</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="entry-notes"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Post-Administration Notes (Optional)
              </label>
              <textarea
                id="entry-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observation period outcome, reactions, or travel compliance notes…"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {/* STEP 3: Drag-and-Drop Document Scanner */}
        {step === 3 && (
          <div className="space-y-5">
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                const dropped = e.dataTransfer.files?.[0]
                if (dropped) processSelectedFile(dropped)
              }}
              className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                isDragging
                  ? 'border-blue-500 bg-blue-50 scale-[1.01] dark:border-blue-400 dark:bg-blue-500/10'
                  : uploadStatus === 'done'
                    ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-500/50 dark:bg-emerald-500/5'
                    : 'border-slate-300 bg-slate-50 hover:border-blue-400 dark:border-slate-700 dark:bg-[#0B0F19]/80 dark:hover:border-blue-500/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => processSelectedFile(e.target.files?.[0])}
                className="hidden"
              />

              {uploadStatus === 'idle' && (
                <div className="space-y-3">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 ring-1 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/30">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Drag &amp; drop scanned immunization proof here
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Supports PDF, PNG, or JPEG clinical cards up to 10 MB
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <RippleButton
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                    >
                      Browse Local File
                    </RippleButton>
                    <RippleButton
                      onClick={handleSimulateSampleScan}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-[#1A2235] dark:text-emerald-400 dark:hover:border-emerald-500/50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Simulate Paper Card Scan
                    </RippleButton>
                  </div>
                </div>
              )}

              {uploadStatus === 'uploading' && (
                <div className="mx-auto max-w-md space-y-3 py-4">
                  <p className="text-sm font-bold text-blue-700 dark:text-blue-300">
                    Encrypting &amp; scanning immunization document…
                  </p>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {uploadProgress}% · Computing SHA-256 integrity hash
                  </p>
                </div>
              )}

              {uploadStatus === 'done' && attachedDoc && (
                <div className="space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 ring-1 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-400 dark:ring-emerald-500/40">
                    <FileCheck2 className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Document Verified &amp; Attached
                    </span>
                    <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                      {attachedDoc.fileName}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {attachedDoc.fileSize} · {attachedDoc.hash}
                    </p>
                  </div>

                  {attachedDoc.previewUrl && (
                    <img
                      src={attachedDoc.previewUrl}
                      alt="Uploaded document preview"
                      className="mx-auto max-h-36 rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setUploadStatus('idle')
                      setUploadProgress(0)
                      setAttachedDoc(null)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-300 hover:text-rose-700 dark:border-slate-700 dark:bg-transparent dark:text-slate-400 dark:hover:border-rose-500/40 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Replace Attachment
                  </button>
                </div>
              )}
            </div>

            {/* Summary Review Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0F1523] dark:text-slate-300">
              <span>
                Saving:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {disease}
                </strong>{' '}
                ({doseNumber})
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                {dateAdministered} · Lot {lotNumber.toUpperCase()}
              </span>
            </div>
          </div>
        )}

        {/* Stepper Navigation Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-5 dark:border-slate-800">
          {step > 1 ? (
            <RippleButton
              onClick={() => {
                setErrorMsg('')
                setStep((s) => s - 1)
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200 dark:hover:border-slate-500"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </RippleButton>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <RippleButton
              onClick={validateAndNext}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </RippleButton>
          ) : (
            <RippleButton
              type="submit"
              disabled={uploadStatus !== 'done'}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
            >
              <ShieldCheck className="h-4 w-4" />
              Save to Encrypted Vault
            </RippleButton>
          )}
        </div>
      </form>
    </div>
  )
}
