/**
 * @file useVaxGuard.js
 * React Context object and custom consumer hook kept separate from the Provider
 * component so Vite React Fast Refresh stays cleanly compatible.
 */

import { createContext, useContext } from 'react'

export const VaxGuardContext = createContext(null)

/**
 * Custom hook for consuming VaxGuardContext safely inside child components.
 */
export function useVaxGuard() {
  const ctx = useContext(VaxGuardContext)
  if (!ctx) {
    throw new Error('useVaxGuard must be used within a VaxGuardProvider')
  }
  return ctx
}

