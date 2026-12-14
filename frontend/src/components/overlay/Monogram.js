export const Monogram = ({ className = "", ...rest }) => (
  <svg viewBox="0 0 64 72" fill="none" className={className} aria-hidden="true" {...rest}>
    <path d="M6 70V34C6 20 18 10 32 2C46 10 58 20 58 34V70" stroke="currentColor" strokeWidth="2.2" />
    <path
      d="M14 70V38C14 34 16.5 32 18 31C18 27 21 24 24 23.5C25 19.5 28.5 16.5 32 13C35.5 16.5 39 19.5 40 23.5C43 24 46 27 46 31C47.5 32 50 34 50 38V70"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity="0.7"
    />
    <circle cx="32" cy="7.5" r="1.6" fill="currentColor" />
    <text x="32" y="55" textAnchor="middle" fill="currentColor" fontFamily="Cinzel, serif" fontSize="14" letterSpacing="1">
      S·A
    </text>
  </svg>
);
