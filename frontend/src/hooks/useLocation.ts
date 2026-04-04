// useLocation Hook — Task 14.1
// Req: 6.1, 6.3, 6.4, 6.5, 6.7

import { useState, useCallback } from 'react'
import { APIClient } from '../utils/apiClient'
import type { LocationInput, LocationDetailLevel, PostCategory } from '../types'

interface LocationState {
  coordinates: { latitude: number; longitude: number } | null
  jisCode: string | null
  isLoading: boolean
  error: string | null
}

interface UseLocationReturn extends LocationState {
  captureLocation: () => Promise<void>
  buildLocationInput: (
    category: PostCategory,
    detailLevel: LocationDetailLevel,
    storeName?: string,
  ) => LocationInput | undefined
  reset: () => void
}

/**
 * Custom hook for location data handling
 * 位置データ処理のカスタムフック
 */
export const useLocation = (apiClient: APIClient): UseLocationReturn => {
  const [state, setState] = useState<LocationState>({
    coordinates: null,
    jisCode: null,
    isLoading: false,
    error: null,
  })

  // Capture current GPS coordinates via browser Geolocation API
  // Req: 6.1, 6.3
  const captureLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setState(prev => ({ ...prev, error: 'Geolocation is not supported by this browser' }))
      return
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }))

    return new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          try {
            // Convert to JIS code via backend — Req: 6.3
            const { jisCode } = await apiClient.convertCoordinates(latitude, longitude)
            setState({
              coordinates: { latitude, longitude },
              jisCode,
              isLoading: false,
              error: null,
            })
          } catch {
            // Still store coordinates even if JIS conversion fails
            setState({
              coordinates: { latitude, longitude },
              jisCode: null,
              isLoading: false,
              error: null,
            })
          }
          resolve()
        },
        (err) => {
          setState(prev => ({
            ...prev,
            isLoading: false,
            error: `Location access denied: ${err.message}`,
          }))
          resolve()
        },
      )
    })
  }, [apiClient])

  // Build a LocationInput object based on category and detail level
  // Req: 6.5, 6.7, 6.8
  const buildLocationInput = useCallback(
    (
      category: PostCategory,
      detailLevel: LocationDetailLevel,
      storeName?: string,
    ): LocationInput | undefined => {
      if (!state.coordinates) return undefined

      const base: LocationInput = {
        latitude: state.coordinates.latitude,
        longitude: state.coordinates.longitude,
        detailLevel,
      }

      if (category === 'social_issue' && detailLevel === 'detailed' && storeName) {
        base.storeName = storeName
      }

      // personal_concern: force municipality level, no store name
      // Req: 6.8
      if (category === 'personal_concern') {
        base.detailLevel = 'municipality'
        delete base.storeName
      }

      return base
    },
    [state.coordinates],
  )

  const reset = useCallback(() => {
    setState({ coordinates: null, jisCode: null, isLoading: false, error: null })
  }, [])

  return { ...state, captureLocation, buildLocationInput, reset }
}
