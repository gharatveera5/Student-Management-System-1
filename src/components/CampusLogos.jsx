import { useId } from 'react';

export function CampusFlowLogo({ size = 22, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `cf-logo-${uid}`;
  const accentId = `cf-accent-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="5" x2="28" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A9B8FF" />
          <stop offset="55%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#7DE8F2" />
        </linearGradient>
        <linearGradient id={accentId} x1="10" y1="16" x2="26" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6CE6F0" />
          <stop offset="100%" stopColor="#B88CFF" />
        </linearGradient>
      </defs>
      <path
        d="M16 5.5 4.5 11.5 16 17.5 27.5 11.5 16 5.5Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M8.5 15.2v5.4c0 2.4 3.4 4.4 7.5 4.4s7.5-2 7.5-4.4v-5.4l-7.5 3.9-7.5-3.9Z"
        fill="#FFFFFF"
        fillOpacity="0.92"
      />
      <path
        d="M26 12.6v7.2"
        stroke={`url(#${accentId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="26" cy="21.8" r="1.9" fill="#6EE9E6" />
    </svg>
  );
}

export function DepartmentCrest({ index = 0, size = 18 }) {
  const variant = index % 4;

  if (variant === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9 10.5 7 12l2 1.5M15 10.5 17 12l-2 1.5M13 9l-2 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 4.5v15M4.5 12h15" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.55" />
        <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 4 4.5 8.5 12 13l7.5-4.5L12 4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M4.5 12.5 12 17l7.5-4.5M4.5 16.5 12 21l7.5-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 18.5V11.5M10 18.5V7.5M15 18.5V13.5M20 18.5V5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10" cy="7.5" r="1.6" fill="currentColor" />
      <circle cx="20" cy="5.5" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function CampusCrestSeal({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 3.5 26 7.4v7.7c0 6.5-4.2 11.4-10 13.4C10.2 26.5 6 21.6 6 15.1V7.4L16 3.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M16 9.5 10.5 12.4 16 15.3l5.5-2.9L16 9.5Z"
        fill="currentColor"
      />
      <path
        d="M12.2 14.5v2.9c0 1.4 1.7 2.6 3.8 2.6s3.8-1.2 3.8-2.6v-2.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
