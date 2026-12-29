import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  enableSecretTrigger?: boolean;
  showWordmark?: boolean;
  tone?: 'dark' | 'light';
}

const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/atelier-ctrl-olivia';

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  enableSecretTrigger = false,
  showWordmark = true,
  tone = 'dark',
}) => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const clickTimestampsRef = useRef<number[]>([]);

  const dimensions = size === 'sm' ? 32 : size === 'lg' ? 48 : 38;

  const handleClick = () => {
    if (!enableSecretTrigger) {
      navigate('/');
      return;
    }

    const now = Date.now();
    const recent = clickTimestampsRef.current.filter((ts) => now - ts < 2200);
    recent.push(now);
    clickTimestampsRef.current = recent;

    if (recent.length >= 5) {
      clickTimestampsRef.current = [];
      navigate(ADMIN_PATH);
      return;
    }

    navigate('/');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={lang === 'ar' ? 'أوليفيا — الرئيسية' : 'Olivia — Home'}
      className="group inline-flex shrink-0 items-center gap-1.5 sm:gap-2.5 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C98A1A] rounded-lg px-0.5 sm:px-1 py-0.5 cursor-pointer"
    >
      <svg
        width={dimensions}
        height={dimensions}
        viewBox="0 0 64 64"
        fill="none"
        className="h-8 w-8 sm:h-auto sm:w-auto shrink-0 transition-transform duration-200 active:scale-95"
      >
        <circle
          cx="32"
          cy="34"
          r="20"
          stroke={tone === 'light' ? '#FCF9F2' : '#241A12'}
          strokeWidth="3.2"
        />
        <polygon
          points="32,21.5 42.8,27.75 42.8,40.25 32,46.5 21.2,40.25 21.2,27.75"
          fill="#C98A1A"
          fillOpacity="0.18"
          stroke="#C98A1A"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M38.5 13C44.5 10.2 50.5 11.4 51.5 16.8C46 19.6 40.2 18 38.5 13Z"
          fill="#4F6346"
        />
        <path
          d="M38.8 13.2L45.5 15.2"
          stroke={tone === 'light' ? '#241A12' : '#FCF9F2'}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col text-start leading-none">
          <span
            className={`font-display font-semibold tracking-wide sm:tracking-wider ${
              size === 'lg' ? 'text-xl sm:text-2xl' : size === 'sm' ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
            } ${tone === 'light' ? 'text-[#FCF9F2]' : 'text-[#241A12]'}`}
          >
            {lang === 'ar' ? 'أوليفيا' : 'OLIVIA'}
          </span>
          <span
            className={`text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.2em] uppercase ${
              tone === 'light' ? 'text-[#F4ECDD]/70' : 'text-[#6B5848]'
            }`}
          >
            {lang === 'ar' ? 'OLIVIA STORE' : 'NATURAL HONEY & NUTS'}
          </span>
        </div>
      )}
    </button>
  );
};
