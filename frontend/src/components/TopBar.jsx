import { Menu, RefreshCw, Stethoscope } from 'lucide-react'

const PAGE_TITLES = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your health assessments and AI symptom tools',
  },
  checker: {
    title: 'Symptom Checker',
    subtitle: 'Select your current symptoms for educational AI insights',
  },
  results: {
    title: 'Your Health Insights',
    subtitle: 'Model-generated educational predictions from synthetic data',
  },
  reports: {
    title: 'My Health Reports',
    subtitle: 'Review and manage your locally saved symptom assessments',
  },
  about: {
    title: 'About HealthTrack AI',
    subtitle: 'Architecture, synthetic ML model details, and medical disclaimer',
  },
}

export function TopBar({
  activePage,
  backendOnline,
  onOpenSidebar,
  onNavigate,
  onRetryConnection,
}) {
  const meta = PAGE_TITLES[activePage] || PAGE_TITLES.dashboard

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-bold text-[#172B4D] sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {backendOnline === true && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF5EA] px-3 py-1 text-xs font-medium text-emerald-900">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            <span className="hidden sm:inline">AI Engine Online</span>
            <span className="sm:hidden">Online</span>
          </span>
        )}
        {backendOnline === false && (
          <button
            type="button"
            onClick={onRetryConnection}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1DB] px-3 py-1 text-xs font-medium text-amber-900 hover:bg-amber-200/70"
            title="Click to retry backend connection"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Backend Offline</span>
          </button>
        )}
        {backendOnline === null && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Checking API...
          </span>
        )}

        {activePage !== 'checker' && (
          <button
            type="button"
            onClick={() => onNavigate('checker')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F8C] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#06636E] sm:text-sm"
          >
            <Stethoscope className="h-4 w-4" />
            <span className="hidden sm:inline">Check Symptoms</span>
            <span className="sm:hidden">Check</span>
          </button>
        )}
      </div>
    </header>
  )
}
