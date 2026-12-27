interface TopNavProps {
  progress: number;
  activeSection: string;
  musicOn: boolean;
  onToggleMusic: () => void;
  onNavigate: (id: string) => void;
}

const NAV_ITEMS = [
  { id: 'arrival', label: 'Arrival' },
  { id: 'chronicle', label: '1998' },
  { id: 'notes', label: 'Notes' },
  { id: 'scrapbook', label: 'Scrapbook' },
  { id: 'film', label: 'Film' },
  { id: 'wish', label: 'Wish' },
];

export function TopNav({
  progress,
  activeSection,
  musicOn,
  onToggleMusic,
  onNavigate,
}: TopNavProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-night/75 border-b border-brass/15">
      {/* Hairline reading progress bar */}
      <div
        aria-hidden
        className="absolute bottom-0 left-0 h-[1.5px] bg-brass transition-[width] duration-150"
        style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('arrival')}
          className="text-left group focus:outline-none"
        >
          <span className="serif text-base sm:text-lg tracking-[0.14em] text-ivory group-hover:text-champagne transition">
            N. T. R.
          </span>
          <span className="hidden sm:inline-block ml-2.5 text-[10px] tracking-[0.28em] uppercase text-brass/80">
            28 · XII · 1998
          </span>
        </button>

        <nav
          aria-label="Story chapters"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-[11px] tracking-[0.22em] uppercase transition ${
                  active
                    ? 'text-champagne font-medium'
                    : 'text-cream/60 hover:text-ivory'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          id="ambient-music-toggle"
          type="button"
          onClick={onToggleMusic}
          aria-pressed={musicOn}
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] tracking-[0.18em] uppercase transition ${
            musicOn
              ? 'border-brass/60 bg-brass/15 text-champagne'
              : 'border-brass/25 bg-forest/50 text-cream/70 hover:text-ivory hover:border-brass/45'
          }`}
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            {musicOn ? (
              <>
                <path d="M3 8v4h3l4 3V5L6 8H3z" fill="currentColor" stroke="none" />
                <path d="M13.5 7.2a4.2 4.2 0 010 5.6" strokeLinecap="round" />
                <path d="M15.8 5.2a7 7 0 010 9.6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M3 8v4h3l4 3V5L6 8H3z" fill="currentColor" stroke="none" />
                <path d="M13.5 7.5l4 5m0-5l-4 5" strokeLinecap="round" />
              </>
            )}
          </svg>
          <span>{musicOn ? 'Music On' : 'Music Off'}</span>
        </button>
      </div>
    </header>
  );
}
