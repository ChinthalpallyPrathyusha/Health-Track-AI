import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  CalendarClock,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DisclaimerBanner } from '../components/DisclaimerBanner'

function formatTimestamp(isoString) {
  if (!isoString) return new Date().toLocaleString()
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const RANK_STYLES = {
  1: {
    badge: 'bg-[#087F8C] text-white',
    bar: 'bg-[#087F8C]',
    border: 'border-[#087F8C]/30',
    chartFill: '#087F8C',
  },
  2: {
    badge: 'bg-[#42BFC1]/20 text-[#087F8C]',
    bar: 'bg-[#42BFC1]',
    border: 'border-slate-200',
    chartFill: '#42BFC1',
  },
  3: {
    badge: 'bg-slate-100 text-slate-700',
    bar: 'bg-slate-400',
    border: 'border-slate-200',
    chartFill: '#94A3B8',
  },
}

export function ResultsPage({
  result,
  isSaving,
  isSaved,
  saveError,
  onSaveResult,
  onAnalyzeAgain,
  onReturnDashboard,
}) {
  if (!result) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-[#172B4D]">
          Your Health Insights
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          No active analysis found. Select symptoms to generate insights.
        </p>
        <button
          type="button"
          onClick={onAnalyzeAgain}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06636E]"
        >
          Go to Symptom Checker
        </button>
      </div>
    )
  }

  const predictions = result.predictions || []
  const recognizedSymptoms = result.recognized_symptoms || []
  const unknownSymptoms = result.unknown_symptoms || []

  const chartData = predictions.map((item) => ({
    name: item.condition,
    confidence: item.confidence,
    rank: item.rank,
  }))

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header & Summary Card */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF5EA] px-3 py-1 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Analysis Complete
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-[#172B4D]">
            Your Health Insights
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Analyzed on {formatTimestamp(result.analyzed_at)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSaveResult}
            disabled={isSaving || isSaved}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              isSaved
                ? 'bg-[#DDF5EA] text-emerald-900'
                : 'bg-[#087F8C] text-white shadow-sm hover:bg-[#06636E] disabled:opacity-70'
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                <span>Saved to Reports</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-4 w-4" />
                <span>Save Results</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onAnalyzeAgain}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#172B4D] transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Analyze Again</span>
          </button>

          <button
            type="button"
            onClick={onReturnDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>

      {saveError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {saveError}
        </div>
      )}

      {/* Selected Symptoms Summary */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Selected Symptoms Summary
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {recognizedSymptoms.map((sym) => (
            <span
              key={sym}
              className="rounded-full bg-[#F5FAFC] px-3 py-1 text-xs font-medium text-[#087F8C] ring-1 ring-[#087F8C]/20"
            >
              {sym}
            </span>
          ))}
        </div>
        {result.notes && (
          <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
            <span className="font-semibold text-[#172B4D]">Notes: </span>
            {result.notes}
          </p>
        )}
      </div>

      {/* Unknown Symptoms Notice */}
      {unknownSymptoms.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
          <div>
            <p className="font-semibold">Some symptoms were not recognized</p>
            <p className="mt-0.5 text-xs text-sky-900">
              Unrecognized entries excluded from model scoring:{' '}
              {unknownSymptoms.join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* Insufficient Evidence / Inconclusive Banner */}
      {result.inconclusive && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-[#FFF1DB] p-4 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">Inconclusive Result (Low Evidence)</p>
            <p className="mt-0.5 text-xs text-amber-900">
              {result.inconclusive_reason ||
                'The selected symptoms do not strongly match a single pattern in the synthetic model. Top weak matches are shown below for educational context only.'}
            </p>
          </div>
        </div>
      )}

      {/* Clarification Banner on Confidence Scores */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#42BFC1]/30 bg-white px-4 py-3 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#087F8C]" />
        <span>
          <strong>Understanding Model Confidence Scores:</strong> Percentages
          below represent the synthetic Random Forest model&apos;s relative
          classification confidence across trained conditions—not the actual
          probability that you have a disease and not a medical diagnosis.
        </span>
      </div>

      {/* Top 3 Prediction Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {predictions.map((pred) => {
          const rankStyle = RANK_STYLES[pred.rank] || RANK_STYLES[3]
          const clampedConfidence = Math.max(0, Math.min(100, pred.confidence))
          return (
            <article
              key={pred.condition}
              className={`flex flex-col justify-between rounded-3xl border bg-white p-5 shadow-xs transition hover:shadow-md ${rankStyle.border}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${rankStyle.badge}`}
                  >
                    {pred.rank_label || `Match #${pred.rank}`}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Model Confidence
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold text-[#172B4D]">
                  {pred.condition}
                </h3>

                <div className="mt-3">
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Confidence Score
                    </span>
                    <span className="text-lg font-extrabold text-[#087F8C]">
                      {pred.confidence}%
                    </span>
                  </div>
                  <div
                    className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-valuenow={clampedConfidence}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${pred.condition} model confidence`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${rankStyle.bar}`}
                      style={{ width: `${clampedConfidence}%` }}
                    />
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-slate-600">
                  {pred.description}
                </p>

                {pred.associated_symptoms?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Commonly Associated Symptoms
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {pred.associated_symptoms.map((sym) => (
                        <span
                          key={sym}
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {sym}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {pred.general_guidance && (
                <div className="mt-4 rounded-xl bg-[#F5FAFC] p-3 text-[11px] leading-relaxed text-slate-600">
                  <span className="font-semibold text-[#172B4D]">
                    Educational Note:{' '}
                  </span>
                  {pred.general_guidance}
                </div>
              )}
            </article>
          )
        })}
      </div>

      {/* Confidence Comparison Chart */}
      {chartData.length > 0 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h3 className="text-base font-bold text-[#172B4D]">
            Model Confidence Comparison
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Visual comparison of synthetic ML model confidence scores across the
            top three suggestions
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 24, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fontSize: 12, fill: '#172B4D', fontWeight: 600 }}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Model Confidence']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="confidence" radius={[0, 8, 8, 0]} barSize={26}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        (RANK_STYLES[entry.rank] || RANK_STYLES[3]).chartFill
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  )
}
