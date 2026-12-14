import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'

export function useHealthTrackData() {
  const [symptoms, setSymptoms] = useState([])
  const [history, setHistory] = useState([])
  const [modelInfo, setModelInfo] = useState(null)
  const [backendOnline, setBackendOnline] = useState(null)
  const [loadingInitial, setLoadingInitial] = useState(true)
  const [dataError, setDataError] = useState(null)

  const refreshHistory = useCallback(async () => {
    try {
      const res = await api.getHistory()
      setHistory(Array.isArray(res.assessments) ? res.assessments : [])
      return res.assessments || []
    } catch {
      return []
    }
  }, [])

  const refreshAll = useCallback(async () => {
    setLoadingInitial(true)
    setDataError(null)
    try {
      const healthRes = await api.checkHealth()
      setBackendOnline(healthRes?.status === 'ok' && healthRes?.model_ready !== false)

      const [symptomsRes, historyRes, modelRes] = await Promise.allSettled([
        api.getSymptoms(),
        api.getHistory(),
        api.getModelInfo(),
      ])

      if (symptomsRes.status === 'fulfilled') {
        setSymptoms(symptomsRes.value.symptoms || [])
      }
      if (historyRes.status === 'fulfilled') {
        setHistory(historyRes.value.assessments || [])
      }
      if (modelRes.status === 'fulfilled') {
        setModelInfo(modelRes.value)
      }
    } catch (err) {
      setBackendOnline(false)
      setDataError(err.message || 'Backend server is currently unavailable.')
    } finally {
      setLoadingInitial(false)
    }
  }, [])

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  return {
    symptoms,
    history,
    modelInfo,
    backendOnline,
    loadingInitial,
    dataError,
    refreshAll,
    refreshHistory,
    setHistory,
  }
}
