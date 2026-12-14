import {
  Activity,
  FileText,
  Info,
  LayoutDashboard,
  ShieldAlert,
  X,
} from 'lucide-react'
import { Logo } from './Logo'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'checker', label: 'Symptom Checker', icon: Activity },
  { id: 'reports', label: 'My Health Reports', icon: FileText },
  { id: 'about', label: 'About HealthTrack AI', icon: Info },
]

export function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  const handleSelect = (pageId) => {
    onNavigate(pageId)
    onClose()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#172B4D]/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar Navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive =
              activePage === item.id ||
              (activePage === 'results' && item.id === 'checker')

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#087F8C] text-white shadow-sm shadow-[#087F8C]/20'
                    : 'text-[#172B4D]/80 hover:bg-[#F5FAFC] hover:text-[#087F8C]'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive ? 'text-white' : 'text-[#087F8C]'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-[#FFF1DB] p-3.5 text-xs leading-relaxed text-[#172B4D]">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-900">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
              <span>Educational Use Only</span>
            </div>
            <p className="text-[11px] text-amber-900/90">
              Not a medical diagnosis tool. Always consult a qualified healthcare
              professional for medical advice.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
