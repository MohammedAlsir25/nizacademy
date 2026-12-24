import React from 'react';

interface ApexLogoProps {
  variant?: 'dark' | 'light' | 'ocean';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * PLACEHOLDER NiZ Academy wordmark (private build). Alaa's final
 * transparent logo files replace this untouched at switch time —
 * do not treat this text lockup as the final logo.
 * NiZ spelling locked: capital N, small i with lime dot, capital Z.
 */
export function ApexLogo({
  variant = 'dark',
  size = 'md',
  className = '',
}: ApexLogoProps) {
  const textColor = variant === 'dark' ? '#FFFFFF' : 'var(--logo-ink)';
  const fontSize = size === 'sm' ? 'text-[19px]' : size === 'lg' ? 'text-[32px]' : 'text-[23px]';

  return (
    <span
      className={`niz-logo inline-flex items-baseline select-none font-black tracking-[-0.03em] leading-none ${fontSize} ${className}`}
      style={{ color: textColor }}
      aria-label="NiZ Academy"
      role="img"
    >
      <span aria-hidden="true">
        N<span className="relative inline-block">ı<span className="absolute left-1/2 -translate-x-1/2 -top-[0.18em] h-[0.30em] w-[0.30em] rounded-full bg-[#D4F53C]" /></span>Z
        <span className="font-extrabold">ACADEMY</span>
      </span>
    </span>
  );
}
