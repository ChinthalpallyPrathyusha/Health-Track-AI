import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { DisclaimerBanner } from '../components/DisclaimerBanner'

export function SymptomCheckerPage({
  symptoms,
  loadingSymptoms,
  isAnalyzing,
  apiError,
  onAnalyze,
  onClearApiError,
}) {
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [notes, setNotes] = useState('')
  const [validationError, setValidationError] = useState('')

  const filteredSymptoms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return symptoms
    return symptoms.filter((sym) => sym.toLowerCase().includes(query))
  }, [symptoms, searchQuery])

  const toggleSymptom = (symptom) => {
    setValidationError('')
    if (onClearApiError) onClearApiError()
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((item) => item !== symptom)
        : [...prev, symptom]
    )
  }

  const removeSymptom = (symptom) => {
    setSelectedSymptoms((prev) => prev.filter((item) => item !== symptom))
  }

  const handleClearAll = () => {
    setSelectedSymptoms([])
    setNotes('')
    setSearchQuery('')
    setValidationError('')
    if (onClearApiError) onClearApiError()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (selectedSymptoms.length === 0) {
      setValidationError('Please enter at least one symptom')
      return
    }
    setValidationError('')
    await onAnalyze(selectedSymptoms, notes)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DisclaimerBanner compact />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-7"
      >
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#172B4D]">
              Select Your Symptoms
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Search and select one or more symptoms below to generate
              AI-powered educational insights.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearAll}
            disabled={selectedSymptoms.length === 0 && !notes && !searchQuery}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All</span>
          </button>
        </div>

        {/* Selected Symptoms Display */}
        <div className="mb-6 rounded-2xl border border-slate-200/80 bg-[#F5FAFC] p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Selected Symptoms ({selectedSymptoms.length})
            </span>
          </div>
          {selectedSymptoms.length === 0 ? (
            <p className="text-xs text-slate-500">
              No symptoms selected yet. Click symptoms below to add them.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {selectedSymptoms.map((symptom) => (
                <span
                  key={symptom}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#087F8C] px-3 py-1 text-xs font-medium text-white shadow-xs"
                >
                  <span>{symptom}</span>
                  <button
                    type="button"
                    onClick={() => removeSymptom(symptom)}
                    className="rounded-full p-0.5 hover:bg-white/20"
                    aria-label={`Remove ${symptom}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Validation & API Errors */}
        {(validationError || apiError) && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <span>{validationError || apiError}</span>
          </div>
        )}

        {/* Search Input */}
        <div className="relative mb-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symptoms (e.g., Fever, Headache, Cough)..."
            aria-label="Search symptoms"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-[#172B4D] placeholder-slate-400 outline-none transition focus:border-[#087F8C] focus:ring-2 focus:ring-[#087F8C]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear symptom search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Symptom Chips Grid */}
        {loadingSymptoms ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#087F8C]" />
            <span>Loading available symptoms...</span>
          </div>
        ) : symptoms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
            Symptom catalog could not be loaded. Please check that the Flask
            backend server is running.
          </div>
        ) : filteredSymptoms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            No symptoms match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3"
            role="group"
            aria-label="Available symptoms"
          >
            {filteredSymptoms.map((symptom) => {
              const isSelected = selectedSymptoms.includes(symptom)
              return (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => toggleSymptom(symptom)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    isSelected
                      ? 'border-[#087F8C] bg-[#087F8C]/10 text-[#087F8C] shadow-xs'
                      : 'border-slate-200 bg-white text-[#172B4D] hover:border-[#42BFC1] hover:bg-[#F5FAFC]'
                  }`}
                >
                  <span>{symptom}</span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${
                      isSelected
                        ? 'border-[#087F8C] bg-[#087F8C] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Optional Additional Notes */}
        <div className="mt-6">
          <label
            htmlFor="symptom-notes"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Additional Notes (Optional)
          </label>
          <textarea
            id="symptom-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            placeholder="Optional context such as duration or mildness (for your personal report notes)..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder-slate-400 outline-none transition focus:border-[#087F8C] focus:ring-2 focus:ring-[#087F8C]/15"
          />
        </div>

        {/* Submit Button */}
        <div className="mt-6 flex flex-col items-stretch justify-end gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#087F8C] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#06636E] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing Symptoms...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Analyze Symptoms</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
