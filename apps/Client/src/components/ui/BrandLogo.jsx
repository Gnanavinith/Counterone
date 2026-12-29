import React from 'react';

export default function BrandLogo({ variant = 'full', className = '' }) {
  if (variant === 'icon') {
    return (
      <img
        src="/counterone-logo/counterone-icon.svg"
        alt="CounterOne"
        className={`h-8 w-8 shrink-0 ${className}`}
      />
    );
  }

  return (
    <picture className={`inline-flex items-center ${className}`}>
      <source
        media="(prefers-color-scheme: dark)"
        srcSet="/counterone-logo/counterone-logo-dark.svg"
      />
      <img
        src="/counterone-logo/counterone-logo-light.svg"
        alt="CounterOne"
        className="h-8 w-auto"
      />
    </picture>
  );
}
