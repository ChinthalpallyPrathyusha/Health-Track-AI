import { useState } from 'react'
import {
  CalendarClock,
  Database,
  Eye,
  FileText,
  PlusCircle,
  Trash2,
  X,
} from 'lucide-react'
import { DisclaimerBanner } from '../components/DisclaimerBanner'

function formatDateTime(isoString) {
  if (!isoString) return '—'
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

export function HistoryPage({
  history,
  loading,
  selectedReport,
  onSelectReport,
  onDeleteReport,
  onStartNew,
}) {
  const [deletingId, setDeletingId] = useState(null)

  const handleDelete = async (id) => {
    setDeletingId(id)
    try {
      await onDeleteReport(id)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">
            My Health Reports
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review or manage symptom assessments saved during your sessions.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#087F8C] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#06636E]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Start New Assessment</span>
        </button>
      </div>

      {/* Local Storage Scope Disclosure */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#42BFC1]/30 bg-white p-4 text-xs leading-relaxed text-slate-600">
        <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#087F8C]" />
        <span>
          <strong>Local Application Storage Notice:</strong> Authentication is
          outside the initial scope of HealthTrack AI. Saved reports are stored
          locally in this application instance&apos;s SQLite database and do not
          represent a private or encrypted patient medical account.
        </span>
      </div>

      {/* History List */}
      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading saved assessments...
        </div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5FAFC] text-[#087F8C]">
            <FileText className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-[#172B4D]">
            No Saved Health Reports Yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            After running a symptom analysis, click &ldquo;Save Results&rdquo;
            on the insights page to store your assessment here.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06636E]"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Check Your Symptoms</span>
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-[#F5FAFC] text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Report ID</th>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5">Selected Symptoms</th>
                  <th className="px-5 py-3.5">Top Model Match</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-[#F5FAFC]/60"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#172B4D]">
                      #{item.id}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
                      {formatDateTime(item.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {item.selected_symptoms.slice(0, 3).map((sym) => (
                          <span
                            key={sym}
                            className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                          >
                            {sym}
                          </span>
                        ))}
                        {item.selected_symptoms.length > 3 && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                            +{item.selected_symptoms.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#172B4D]">
                          {item.top_condition}
                        </span>
                        <span className="rounded-full bg-[#DDF5EA] px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                          {item.top_confidence}%
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectReport(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#087F8C] hover:bg-[#F5FAFC]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          aria-label={`Delete report #${item.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>
                            {deletingId === item.id ? 'Deleting...' : 'Delete'}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detailed Report Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B4D]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[#087F8C]">
                  Saved Assessment #{selectedReport.id}
                </span>
                <h3
                  id="report-modal-title"
                  className="mt-1 text-xl font-bold text-[#172B4D]"
                >
                  Assessment Summary
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>{formatDateTime(selectedReport.created_at)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectReport(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close report details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Selected Symptoms
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedReport.selected_symptoms.map((sym) => (
                    <span
                      key={sym}
                      className="rounded-full bg-[#F5FAFC] px-3 py-1 text-xs font-medium text-[#087F8C] ring-1 ring-[#087F8C]/20"
                    >
                      {sym}
                    </span>
                  ))}
                </div>
              </div>

              {selectedReport.notes && (
                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <span className="font-semibold text-[#172B4D]">Notes: </span>
                  {selectedReport.notes}
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Predicted Conditions (Model Confidence)
                </h4>
                <div className="mt-2.5 space-y-3">
                  {selectedReport.predictions.map((pred, idx) => (
                    <div
                      key={`${pred.condition}-${idx}`}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-semibold text-[#087F8C]">
                            {pred.rank_label || `Match #${idx + 1}`}
                          </span>
                          <p className="text-base font-bold text-[#172B4D]">
                            {pred.condition}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#DDF5EA] px-3 py-1 text-xs font-bold text-emerald-900">
                          {pred.confidence}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#087F8C]"
                          style={{
                            width: `${Math.max(0, Math.min(100, pred.confidence))}%`,
                          }}
                        />
                      </div>
                      {pred.description && (
                        <p className="mt-2 text-xs text-slate-600">
                          {pred.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <DisclaimerBanner compact />
            </div>
          </div>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  )
}
