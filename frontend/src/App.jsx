import { useCallback, useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { Toast } from './components/Toast'
import { TopBar } from './components/TopBar'
import { useHealthTrackData } from './hooks/useHealthTrackData'
import { AboutPage } from './pages/AboutPage'
import { DashboardPage } from './pages/DashboardPage'
import { HistoryPage } from './pages/HistoryPage'
import { ResultsPage } from './pages/ResultsPage'
import { SymptomCheckerPage } from './pages/SymptomCheckerPage'
import { api } from './services/api'

export function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const {
    symptoms,
    history,
    modelInfo,
    backendOnline,
    loadingInitial,
    refreshAll,
    refreshHistory,
  } = useHealthTrackData()

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [predictError, setPredictError] = useState('')
  const [currentResult, setCurrentResult] = useState(null)

  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  const [selectedHistoryReport, setSelectedHistoryReport] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev))
    }, 4000)
  }, [])

  const handleAnalyzeSymptoms = async (selectedSymptoms, notes) => {
    setIsAnalyzing(true)
    setPredictError('')
    setSaveError('')
    setIsSaved(false)

    try {
      const result = await api.predictSymptoms(selectedSymptoms, notes)
      setCurrentResult(result)
      setActivePage('results')
    } catch (err) {
      const msg =
        err?.message || 'Unable to predict conditions at this time'
      setPredictError(msg)
      showToast(msg, 'error')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSaveResult = async () => {
    if (!currentResult || isSaved) return
    setIsSaving(true)
    setSaveError('')

    try {
      await api.saveResult({
        selected_symptoms: currentResult.recognized_symptoms,
        predictions: currentResult.predictions,
        notes: currentResult.notes || '',
        inconclusive: Boolean(currentResult.inconclusive),
        analyzed_at: currentResult.analyzed_at,
      })
      setIsSaved(true)
      await refreshHistory()
      showToast('Assessment saved to My Health Reports.', 'success')
    } catch (err) {
      const msg = err?.message || 'Failed to save assessment results.'
      setSaveError(msg)
      showToast(msg, 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteReport = async (id) => {
    try {
      await api.deleteHistoryItem(id)
      if (selectedHistoryReport?.id === id) {
        setSelectedHistoryReport(null)
      }
      await refreshHistory()
      showToast(`Report #${id} deleted.`, 'info')
    } catch (err) {
      showToast(err?.message || 'Failed to delete report.', 'error')
    }
  }

  const handleViewReportFromDashboard = (report) => {
    setSelectedHistoryReport(report)
    setActivePage('reports')
  }

  return (
    <div className="flex min-h-screen bg-[#F5FAFC] text-[#172B4D]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activePage={activePage}
          backendOnline={backendOnline}
          onOpenSidebar={() => setSidebarOpen(true)}
          onNavigate={setActivePage}
          onRetryConnection={refreshAll}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activePage === 'dashboard' && (
            <DashboardPage
              symptoms={symptoms}
              history={history}
              modelInfo={modelInfo}
              loadingInitial={loadingInitial}
              onNavigate={setActivePage}
              onViewReport={handleViewReportFromDashboard}
            />
          )}

          {activePage === 'checker' && (
            <SymptomCheckerPage
              symptoms={symptoms}
              loadingSymptoms={loadingInitial && symptoms.length === 0}
              isAnalyzing={isAnalyzing}
              apiError={predictError}
              onAnalyze={handleAnalyzeSymptoms}
              onClearApiError={() => setPredictError('')}
            />
          )}

          {activePage === 'results' && (
            <ResultsPage
              result={currentResult}
              isSaving={isSaving}
              isSaved={isSaved}
              saveError={saveError}
              onSaveResult={handleSaveResult}
              onAnalyzeAgain={() => setActivePage('checker')}
              onReturnDashboard={() => setActivePage('dashboard')}
            />
          )}

          {activePage === 'reports' && (
            <HistoryPage
              history={history}
              loading={loadingInitial}
              selectedReport={selectedHistoryReport}
              onSelectReport={setSelectedHistoryReport}
              onDeleteReport={handleDeleteReport}
              onStartNew={() => setActivePage('checker')}
            />
          )}

          {activePage === 'about' && <AboutPage modelInfo={modelInfo} />}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}

export default App
