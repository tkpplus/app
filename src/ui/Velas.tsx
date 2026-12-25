/** Dos velas encendidas en sus candeleros. Son adorno: no dicen nada a los lectores de pantalla. */
export const Velas = ({ className = '' }: { className?: string }) => (
  <span className={`velas ${className}`} aria-hidden>
    {[0, 1].map((n) => (
      <svg key={n} viewBox="0 0 28 72">
        <radialGradient id="halo-vela"><stop stopColor="#ffb547" /><stop offset="1" stopColor="#ffb547" stopOpacity="0" /></radialGradient>
        <circle className="halo" cx="14" cy="14" r="30" fill="url(#halo-vela)" />
        <path className="llama" d="M14 3c4 5.5 6 9 6 12.4A6 6 0 0 1 14 22a6 6 0 0 1-6-6.600C8 12 10 8.500 14 3Z" fill="#ff9f3e" />
        <path className="llama" d="M14 10c2.200 3 3.200 5 3.200 7A3.200 3.200 0 0 1 14 21a3.200 3.200 0 0 1-3.200-4c0-2 1-4 3.200-7Z" fill="#fff1b8" />
        <path d="M9.500 24h9v21h-9z" fill="#fbf3e2" /><path d="M15.500 24h3v21h-3z" fill="#dccbad" />
        <path d="M7 44h14l-2 6h-3.600v8.500c5 .6 8.600 3 8.600 6.500v3H4v-3c0-3.500 3.600-5.900 8.600-6.500V50H9z" fill="#d9a441" /><path d="M7 44h14l-.7 2H7.700z" fill="#f4cf82" />
      </svg>
    ))}
  </span>
);
