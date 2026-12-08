const REASONS = [
  {
    title: 'Enjoy on your TV',
    desc: 'Watch on smart TVs, consoles, streaming devices, and more.',
    icon: (
      <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none">
        <defs>
          <linearGradient id="tvGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="50%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <rect x="8" y="14" width="48" height="32" rx="4" fill="url(#tvGrad)" opacity="0.28" stroke="url(#tvGrad)" strokeWidth="2.5" />
        <rect x="13" y="19" width="38" height="22" rx="2" fill="url(#tvGrad)" opacity="0.55" />
        <path d="M22 52h20M32 46v6" stroke="url(#tvGrad)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Download your shows to watch offline',
    desc: 'Save your favorites and enjoy them when you are offline.',
    icon: (
      <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none">
        <defs>
          <linearGradient id="dlGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="22" fill="url(#dlGrad)" opacity="0.9" />
        <path d="M32 20v20m0 0l-8-8m8 8l8-8" stroke="#180d28" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Watch everywhere',
    desc: 'Stream movies and TV shows on your phone, tablet, laptop, and TV.',
    icon: (
      <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none">
        <defs>
          <linearGradient id="scopeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <path d="M18 42l22-22 8 8-22 22-8-8z" fill="url(#scopeGrad)" opacity="0.85" />
        <circle cx="44" cy="20" r="8" fill="#fb7185" opacity="0.95" />
        <path d="M14 48l6-6" stroke="#c084fc" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Create profiles for kids',
    desc: 'Provide a separate experience for children with age-appropriate content.',
    icon: (
      <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none">
        <defs>
          <linearGradient id="kidsGrad1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f9a8d4" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient id="kidsGrad2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <rect x="12" y="14" width="24" height="24" rx="5" fill="url(#kidsGrad1)" />
        <circle cx="20" cy="24" r="1.8" fill="#1f1135" />
        <circle cx="28" cy="24" r="1.8" fill="#1f1135" />
        <path d="M20 30c2 2.5 6 2.5 8 0" stroke="#1f1135" strokeWidth="2" strokeLinecap="round" />
        <rect x="28" y="28" width="24" height="24" rx="5" fill="url(#kidsGrad2)" />
        <circle cx="36" cy="38" r="1.8" fill="#ffffff" />
        <circle cx="44" cy="38" r="1.8" fill="#ffffff" />
        <path d="M36 44c2 2.5 6 2.5 8 0" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function MoreReasonsSection() {
  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-8 md:px-10 py-8">
      <h2 className="text-xl sm:text-2xl font-bold text-white mb-5">More reasons to join</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {REASONS.map((card) => (
          <div
            key={card.title}
            className="relative rounded-2xl p-6 min-h-[235px] flex flex-col justify-between overflow-hidden border border-white/10 bg-gradient-to-br from-[#192247] via-[#1c1635] to-[#210e1e] hover:-translate-y-1 hover:border-white/20 transition-all duration-300 shadow-lg"
          >
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2.5 leading-snug">
                {card.title}
              </h3>
              <p className="text-sm text-neutral-300/90 leading-relaxed">{card.desc}</p>
            </div>

            <div className="flex justify-end mt-6">{card.icon}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
