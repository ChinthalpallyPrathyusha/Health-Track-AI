import {
  Activity,
  ArrowRight,
  CalendarClock,
  ClipboardList,
  HeartPulse,
  Sparkles,
  Stethoscope,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DisclaimerBanner } from '../components/DisclaimerBanner'

function formatDate(isoString) {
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

export function DashboardPage({
  symptoms,
  history,
  modelInfo,
  loadingInitial,
  onNavigate,
  onViewReport,
}) {
  const totalAssessments = history.length
  const lastAssessment = history[0] || null
  const availableSymptomsCount = symptoms.length
  const supportedConditionsCount = modelInfo?.num_classes || null

  // Build chart data from actual saved assessments
  const conditionFrequencyMap = history.reduce((acc, item) => {
    const cond = item.top_condition
    if (cond) {
      acc[cond] = (acc[cond] || 0) + 1
    }
    return acc
  }, {})

  const chartData = Object.entries(conditionFrequencyMap)
    .map(([condition, count]) => ({ condition, count }))
    .slice(0, 6)

  const statsCards = [
    {
      label: 'Total Assessments',
      value: loadingInitial ? '...' : String(totalAssessments),
      subtext:
        totalAssessments === 0
          ? 'No saved reports yet'
          : 'Saved in local database',
      icon: ClipboardList,
      accentBg: 'bg-[#087F8C]/10',
      accentText: 'text-[#087F8C]',
    },
    {
      label: 'Last Assessment',
      value: loadingInitial
        ? '...'
        : lastAssessment
        ? lastAssessment.top_condition
        : 'None yet',
      subtext: lastAssessment
        ? formatDate(lastAssessment.created_at)
        : 'Run your first symptom check',
      icon: CalendarClock,
      accentBg: 'bg-[#42BFC1]/15',
      accentText: 'text-[#087F8C]',
    },
    {
      label: 'Available Symptoms',
      value: loadingInitial ? '...' : String(availableSymptomsCount),
      subtext:
        availableSymptomsCount > 0
          ? 'Ready in symptom catalog'
          : 'Connect backend to load',
      icon: Activity,
      accentBg: 'bg-[#DDF5EA]',
      accentText: 'text-emerald-800',
    },
    {
      label: 'Health Insights',
      value: loadingInitial
        ? '...'
        : supportedConditionsCount
        ? `${supportedConditionsCount} Conditions`
        : 'AI Ready',
      subtext: modelInfo
        ? `Random Forest (${Math.round((modelInfo.metrics?.accuracy || 0) * 100)}% test acc.)`
        : 'Synthetic ML demonstration',
      icon: HeartPulse,
      accentBg: 'bg-[#FFF1DB]',
      accentText: 'text-amber-800',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#087F8C] via-[#0A8E9C] to-[#42BFC1] p-6 text-white shadow-md sm:p-8">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Educational AI Symptom Exploration</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Your Health Insights, Powered by AI
          </h2>
          <p className="text-sm leading-relaxed text-white/90 sm:text-base">
            Understand your symptoms better with AI-powered health insights.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onNavigate('checker')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#087F8C] shadow-sm transition hover:bg-[#F5FAFC]"
            >
              <Stethoscope className="h-4 w-4" />
              <span>Check Your Symptoms</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        {/* Subtle decorative circles */}
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 right-20 h-44 w-44 rounded-full bg-white/10"
          aria-hidden="true"
        />
      </section>

      {/* Dashboard Metric Cards */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Dashboard Summary Cards"
      >
        {statsCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-xl font-bold text-[#172B4D] sm:text-2xl">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.accentBg} ${card.accentText}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">{card.subtext}</p>
            </div>
          )
        })}
      </section>

      {/* Quick Action + Recent Activity Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Prominent Symptom Checker Quick Action Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DDF5EA] text-[#087F8C]">
              <Stethoscope className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#172B4D]">
              Start a Symptom Assessment
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Select one or more symptoms from our structured catalog to view
              the top three potential conditions predicted by our Random Forest
              model, along with confidence scores and educational details.
            </p>
            <ul className="space-y-2 pt-1 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#087F8C]" />
                Searchable list of {availableSymptomsCount || 30} common symptoms
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#42BFC1]" />
                Top 3 ranked model confidence scores
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Save reports locally to SQLite for reference
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('checker')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#087F8C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#06636E]"
            >
              <span>Check Your Symptoms</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Saved Assessments Insights / Empty State */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#172B4D]">
                Saved Report Overview
              </h3>
              <p className="text-xs text-slate-500">
                {totalAssessments > 0
                  ? 'Top predicted conditions across your locally saved reports'
                  : 'Your saved assessment summaries will appear here'}
              </p>
            </div>
            {totalAssessments > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-xs font-semibold text-[#087F8C] hover:underline"
              >
                View All Reports
              </button>
            )}
          </div>

          {totalAssessments === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#F5FAFC] px-6 py-10 text-center">
              <ClipboardList className="mb-3 h-9 w-9 text-[#42BFC1]" />
              <p className="text-sm font-semibold text-[#172B4D]">
                No saved assessments yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Complete a symptom check and click &ldquo;Save Results&rdquo; to
                build your personal local report history.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="condition"
                      tick={{ fontSize: 11, fill: '#172B4D' }}
                      interval={0}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Saved Reports"
                      fill="#087F8C"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-[#F5FAFC]/60">
                {history.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#172B4D]">
                        {item.top_condition}
                      </span>
                      <span className="ml-2 text-slate-500">
                        ({item.selected_symptoms.length} symptoms)
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[#DDF5EA] px-2.5 py-0.5 font-semibold text-emerald-900">
                        {item.top_confidence}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onViewReport(item)}
                        className="font-semibold text-[#087F8C] hover:underline"
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  )
}
