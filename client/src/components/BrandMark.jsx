export default function BrandMark({ size = 38, className = '' }) {
  return (
    <span
      className={`jj-mark ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" width={size} height={size} fill="none">
        <defs>
          <linearGradient id="jjMarkBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#0f5c52" />
            <stop offset="1" stopColor="#177a6b" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#jjMarkBg)" />
        {/* Acoustic wave rings */}
        <path
          d="M11 20C11 15.0294 15.0294 11 20 11C24.9706 11 29 15.0294 29 20"
          stroke="#f6a96b"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />
        <path
          d="M7.5 20C7.5 13.0964 13.0964 7.5 20 7.5C26.9036 7.5 32.5 13.0964 32.5 20"
          stroke="#fff7ee"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeDasharray="2 3"
          strokeOpacity="0.35"
        />
        {/* Civic voice bars / pillar */}
        <rect x="13" y="21" width="2.8" height="7" rx="1.4" fill="#fff7ee" fillOpacity="0.9" />
        <rect x="18.6" y="15" width="2.8" height="15" rx="1.4" fill="#f3823d" />
        <rect x="24.2" y="19" width="2.8" height="9" rx="1.4" fill="#fff7ee" fillOpacity="0.9" />
        {/* Foundation bar */}
        <rect x="11" y="31.5" width="18" height="2" rx="1" fill="#fff7ee" fillOpacity="0.65" />
      </svg>
    </span>
  );
}
