import React from 'react';

interface PrincipiaLogoProps {
  className?: string;
}

export const PrincipiaLogo: React.FC<PrincipiaLogoProps> = ({
  className = 'h-7 w-7',
}) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="14" fill="#0F172A" />
      <circle
        cx="32"
        cy="32"
        r="20"
        stroke="#38BDF8"
        strokeOpacity="0.4"
        strokeWidth="1.75"
        strokeDasharray="3 3"
      />
      <path
        d="M32 13L18 47"
        stroke="#F8FAFC"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M32 13L46 47"
        stroke="#F8FAFC"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M21 37C24.8 33.2 28.4 31.5 32 31.5C35.6 31.5 39.2 33.2 43 37"
        stroke="#60A5FA"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="13"
        r="3.5"
        fill="#2563EB"
        stroke="#F8FAFC"
        strokeWidth="1.5"
      />
      <circle cx="32" cy="31.5" r="2.75" fill="#F8FAFC" />
    </svg>
  );
};
