export function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#087F8C] to-[#42BFC1] text-white shadow-sm">
        {/* Medical Cross + AI Circuit Pulse */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M13 6.5C13 5.67157 13.6716 5 14.5 5H17.5C18.3284 5 19 5.67157 19 6.5V13H25.5C26.3284 13 27 13.6716 27 14.5V17.5C27 18.3284 26.3284 19 25.5 19H19V25.5C19 26.3284 18.3284 27 17.5 27H14.5C13.6716 27 13 26.3284 13 25.5V19H6.5C5.67157 19 5 18.3284 5 17.5V14.5C5 13.6716 5.67157 13 6.5 13H13V6.5Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M8.5 16H12.5L14.5 12.5L17.5 19.5L19.5 16H23.5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="7" r="2.2" fill="#DDF5EA" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="block text-base font-bold tracking-tight text-[#172B4D]">
            HealthTrack <span className="text-[#087F8C]">AI</span>
          </span>
          <span className="block text-[11px] font-medium text-slate-500">
            Symptom Insights
          </span>
        </div>
      )}
    </div>
  )
}
