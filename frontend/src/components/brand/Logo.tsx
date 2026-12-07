import React from 'react';
import Link from 'next/link';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  href?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'light',
  size = 'md',
  showText = true,
  href = '/'
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl'
  };

  const isDark = variant === 'dark';

  const content = (
    <div className="flex items-center gap-2.5 select-none group">
      {/* Brand Icon Mark */}
      <div className={`relative flex items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${iconSizes[size]} ${isDark ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-navy-800 text-white shadow-sm'}`}>
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5/6 h-5/6"
        >
          {/* Stylized Modern House / Property Gable */}
          <path
            d="M16 4L4 13.5V26C4 27.1 4.9 28 6 28H26C27.1 28 28 27.1 28 26V13.5L16 4Z"
            fill="currentColor"
            fillOpacity={isDark ? "0.2" : "0.15"}
          />
          <path
            d="M16 4L4 13.5V26C4 27.1046 4.89543 28 6 28H26C27.1046 28 28 27.1046 28 26V13.5L16 4Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Keyhole / Doorway Accent representing rental room keys & security */}
          <path
            d="M16 14C14.8954 14 14 14.8954 14 16C14 16.7347 14.398 17.3764 14.9902 17.7212L14.2 23H17.8L17.0098 17.7212C17.602 17.3764 18 16.7347 18 16C18 14.8954 17.1046 14 16 14Z"
            fill="#2563EB"
            className={isDark ? "fill-white" : "fill-blue-500"}
          />
          {/* Modern Windows */}
          <rect x="7.5" y="15" width="3.5" height="4" rx="0.75" fill="currentColor" fillOpacity="0.8" />
          <rect x="21" y="15" width="3.5" height="4" rx="0.75" fill="currentColor" fillOpacity="0.8" />
        </svg>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-bold tracking-tight ${textSizes[size]} ${isDark ? 'text-white' : 'text-navy-800'}`}>
            Room Rent
          </span>
          <span className={`text-[10px] uppercase font-semibold tracking-wider ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
            Management
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return <Link href={href} className="inline-block">{content}</Link>;
  }

  return content;
};
