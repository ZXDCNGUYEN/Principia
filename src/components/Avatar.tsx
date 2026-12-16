import React from 'react';

interface AvatarProps {
  name: string;
  imageUrl?: string;
  color?: string;
  size?: number;
  className?: string;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  // CJK names: use the first character only.
  if (/[㐀-鿿]/.test(parts[0])) return parts[0].slice(0, 1);
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({ name, imageUrl, color = '#1D4ED8', size = 36, className = '' }) => {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        width={size}
        height={size}
        className={`shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white ring-2 ring-white ${className}`}
      style={{ width: size, height: size, backgroundColor: color, fontSize: Math.max(11, size * 0.38) }}
    >
      {initialsOf(name)}
    </span>
  );
};
