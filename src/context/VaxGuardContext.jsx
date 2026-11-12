/**
 * @file VaxGuardContext.jsx
 * Global React Context & state provider for VaxGuard.
 * Coordinates immunization records, user profile & notification settings,
 * light/dark theme mode, dynamic analytics, localStorage persistence, and toast feedback.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { VaxGuardContext } from './useVaxGuard.js'
import {
  DEFAULT_USER_PROFILE,
  INITIAL_VACCINE_RECORDS,
} from '../data/mockHistory.js'
import {
  computeDashboardAnalytics,
  enrichRecordsWithStatus,
} from '../utils/vaccineLogic.js'

const STORAGE_KEY = 'vaxguard_vault_v3'
const THEME_STORAGE_KEY = 'vaxguard_theme_v1'

/**
 * Loads saved vault state from localStorage with safe JSON fallback.
 */
function loadSavedVault() {
  try {
    if (typeof localStorage === 'undefined') {
      return {
        records: INITIAL_VACCINE_RECORDS,
        userProfile: DEFAULT_USER_PROFILE,
      }
    }
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        Array.isArray(parsed.records) &&
        parsed.records.length > 0 &&
        parsed.userProfile
      ) {
        return {
          records: parsed.records,
          userProfile: parsed.userProfile,
        }
      }
    }
  } catch {
    // Fallback cleanly to default mock dataset
  }
  return {
    records: INITIAL_VACCINE_RECORDS,
    userProfile: DEFAULT_USER_PROFILE,
  }
}

function loadSavedTheme() {
  try {
    if (typeof localStorage === 'undefined') return 'dark'
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function VaxGuardProvider({ children }) {
  const [initialVault] = useState(loadSavedVault)
  const [records, setRecords] = useState(initialVault.records)
  const [userProfile, setUserProfile] = useState(initialVault.userProfile)
  const [theme, setTheme] = useState(loadSavedTheme)
  const [activeView, setActiveView] = useState('dashboard')
  const [prefillEntry, setPrefillEntry] = useState(null)
  const [toast, setToast] = useState(null)

  // Apply and persist light/dark class on root document
  useEffect(() => {
    try {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', theme === 'dark')
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(THEME_STORAGE_KEY, theme)
      }
    } catch {
      // Ignore storage or DOM restrictions
    }
  }, [theme])

  // Persist vault mutations automatically
  useEffect(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ records, userProfile })
        )
      }
    } catch {
      // Ignore storage quota restrictions
    }
  }, [records, userProfile])

  // Auto-dismiss toast notifications after 3.4 seconds
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone })
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const enrichedRecords = useMemo(
    () => enrichRecordsWithStatus(records),
    [records]
  )

  const analytics = useMemo(
    () => computeDashboardAnalytics(records),
    [records]
  )

  const navigateTo = useCallback((view, options = {}) => {
    if (options.prefillEntry) {
      setPrefillEntry(options.prefillEntry)
    } else if (view !== 'entry') {
      setPrefillEntry(null)
    }
    setActiveView(view)
  }, [])

  /**
   * Appends a newly verified/uploaded vaccination record to the vault.
   */
  const addRecord = useCallback(
    (newRecord) => {
      const created = {
        id: `rec-${Date.now()}`,
        ...newRecord,
      }
      setRecords((prev) => [created, ...prev])
      setPrefillEntry(null)
      notify(
        `Encrypted & saved ${created.disease} (${created.doseNumber}) to vault.`
      )
      return created
    },
    [notify]
  )

  /**
   * Updates user profile fields cleanly.
   */
  const updateProfile = useCallback(
    (patch) => {
      setUserProfile((prev) => ({ ...prev, ...patch }))
      notify('Profile details updated in encrypted vault.')
    },
    [notify]
  )

  /**
   * Toggles individual notification channel preferences.
   */
  const toggleNotification = useCallback(
    (channelKey) => {
      setUserProfile((prev) => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          [channelKey]: !prev.notifications[channelKey],
        },
      }))
      notify('Notification preference saved.')
    },
    [notify]
  )

  /**
   * Restores the initial 25-year-old clinical mock history.
   */
  const resetVault = useCallback(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // Ignore storage error
    }
    setRecords(INITIAL_VACCINE_RECORDS)
    setUserProfile(DEFAULT_USER_PROFILE)
    setPrefillEntry(null)
    notify('Vault restored to default clinical demo history.')
  }, [notify])

  const value = useMemo(
    () => ({
      records,
      enrichedRecords,
      analytics,
      userProfile,
      theme,
      toggleTheme,
      activeView,
      prefillEntry,
      toast,
      navigateTo,
      addRecord,
      updateProfile,
      toggleNotification,
      resetVault,
      notify,
    }),
    [
      records,
      enrichedRecords,
      analytics,
      userProfile,
      theme,
      toggleTheme,
      activeView,
      prefillEntry,
      toast,
      navigateTo,
      addRecord,
      updateProfile,
      toggleNotification,
      resetVault,
      notify,
    ]
  )

  return (
    <VaxGuardContext.Provider value={value}>
      {children}
    </VaxGuardContext.Provider>
  )
}
