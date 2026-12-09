import React from 'react';
import { BankBrand } from '../types';

/**
 * Top Illustrated Header — authentic flat Google Pay India pastel sky & sage-hill neighborhood artwork
 */
export const StreetHeaderIllustration: React.FC = () => (
  <svg
    viewBox="0 0 430 218"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-full object-cover select-none pointer-events-none"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gpaySkyFlat" x1="215" y1="0" x2="215" y2="165" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e1f0fe" />
        <stop offset="65%" stopColor="#eef6fe" />
        <stop offset="100%" stopColor="#f6fbff" />
      </linearGradient>
    </defs>

    {/* Flat Soft Sky */}
    <rect width="430" height="218" fill="url(#gpaySkyFlat)" />

    {/* Soft white cloud horizon */}
    <path
      d="M0 108C58 94 114 98 178 110C246 122 320 78 430 58V162H0V108Z"
      fill="#ffffff"
      fillOpacity="0.6"
    />

    {/* Left flat pastel buildings */}
    <rect x="4" y="96" width="52" height="62" rx="2" fill="#dceafa" />
    <g fill="#f5f9ff">
      <rect x="12" y="104" width="6" height="6" rx="1" />
      <rect x="23" y="104" width="6" height="6" rx="1" />
      <rect x="34" y="104" width="6" height="6" rx="1" />
      <rect x="12" y="116" width="6" height="6" rx="1" />
      <rect x="23" y="116" width="6" height="6" rx="1" />
      <rect x="34" y="116" width="6" height="6" rx="1" />
    </g>

    <rect x="0" y="116" width="24" height="58" fill="#cde6b8" />
    <rect x="5" y="124" width="5" height="6" rx="1" fill="#a2cc86" />
    <rect x="13" y="124" width="5" height="6" rx="1" fill="#a2cc86" />
    <rect x="5" y="136" width="5" height="6" rx="1" fill="#a2cc86" />
    <rect x="13" y="136" width="5" height="6" rx="1" fill="#a2cc86" />

    {/* Right flat pastel buildings */}
    <rect x="336" y="118" width="24" height="54" rx="2" fill="#fce4ec" />
    <g fill="#f4b6cb" opacity="0.65">
      <rect x="341" y="126" width="4" height="6" rx="0.5" />
      <rect x="348" y="126" width="4" height="6" rx="0.5" />
      <rect x="341" y="137" width="4" height="6" rx="0.5" />
      <rect x="348" y="137" width="4" height="6" rx="0.5" />
    </g>

    <rect x="362" y="104" width="28" height="72" rx="2" fill="#d3e3fd" />
    <g fill="#ffffff" opacity="0.9">
      <rect x="368" y="114" width="5" height="7" rx="1" />
      <rect x="376" y="114" width="5" height="7" rx="1" />
      <rect x="368" y="128" width="5" height="7" rx="1" />
      <rect x="376" y="128" width="5" height="7" rx="1" />
      <rect x="368" y="142" width="5" height="7" rx="1" />
      <rect x="376" y="142" width="5" height="7" rx="1" />
    </g>

    <rect x="394" y="114" width="36" height="58" rx="2" fill="#ffffff" />
    <g fill="#cfe1fc">
      <rect x="400" y="122" width="5" height="5" rx="1" />
      <rect x="410" y="122" width="5" height="5" rx="1" />
      <rect x="420" y="122" width="5" height="5" rx="1" />
      <rect x="400" y="132" width="5" height="5" rx="1" />
      <rect x="410" y="132" width="5" height="5" rx="1" />
      <rect x="420" y="132" width="5" height="5" rx="1" />
    </g>

    {/* Flat Rolling Pastel Hills */}
    <path d="M0 132C90 124 172 140 264 156C335 168 386 138 430 132V218H0V132Z" fill="#ebf6df" />
    <path d="M0 154C88 142 184 154 276 168C346 178 395 158 430 156V218H0V154Z" fill="#e1f0cf" />
    <path d="M0 184C115 170 218 178 310 190C362 196 402 184 430 180V218H0V184Z" fill="#d5e9bd" />

    {/* Winding white foreground walkway cut */}
    <path d="M52 218C62 202 82 190 128 190C176 190 204 202 238 218H52Z" fill="#ffffff" />
    <rect x="0" y="204" width="430" height="14" fill="#ffffff" />

    {/* Left flat classical bank building */}
    <g transform="translate(38, 134)">
      <path d="M2 16L20 4L38 16H2Z" fill="#81c9bc" />
      <rect x="5" y="16" width="30" height="22" fill="#edf8f5" />
      <rect x="9" y="18" width="3.5" height="17" fill="#93d3c7" />
      <rect x="16" y="18" width="3.5" height="17" fill="#93d3c7" />
      <rect x="23" y="18" width="3.5" height="17" fill="#93d3c7" />
      <rect x="30" y="18" width="3.5" height="17" fill="#93d3c7" />
      <rect x="2" y="36" width="36" height="4" rx="1" fill="#73bfb1" />
    </g>

    {/* Flat Trees */}
    <g fill="#badb98">
      <circle cx="65" cy="119" r="4.5" />
      <rect x="64.2" y="122" width="1.6" height="7" fill="#95be74" />
      <circle cx="92" cy="156" r="5" />
      <rect x="91.2" y="160" width="1.6" height="7" fill="#95be74" />
      <circle cx="176" cy="156" r="5" />
      <rect x="175.2" y="160" width="1.6" height="7" fill="#95be74" />
      <circle cx="312" cy="144" r="4.5" />
      <rect x="311.2" y="148" width="1.6" height="7" fill="#95be74" />
    </g>

    {/* Flat Leaf tufts */}
    <g fill="#7bc47e">
      <ellipse cx="22" cy="199" rx="6" ry="12" transform="rotate(-38 22 199)" />
      <ellipse cx="30" cy="197" rx="5" ry="11" transform="rotate(8 30 197)" />
      <ellipse cx="38" cy="200" rx="5" ry="10" transform="rotate(42 38 200)" />
    </g>
    <g fill="#7bc47e" transform="translate(274, 4)">
      <ellipse cx="22" cy="199" rx="4.5" ry="9" transform="rotate(-35 22 199)" />
      <ellipse cx="29" cy="197" rx="4" ry="9" transform="rotate(6 29 197)" />
      <ellipse cx="35" cy="200" rx="4" ry="8" transform="rotate(38 35 200)" />
    </g>

    {/* Right Flat Street Vendor Cart with QR Stand + Shopper */}
    <g transform="translate(328, 150)">
      <rect x="4" y="0" width="44" height="6" rx="2" fill="#4285f4" />
      <rect x="8" y="6" width="2" height="20" fill="#9aa0a6" />
      <rect x="42" y="6" width="2" height="20" fill="#9aa0a6" />

      <circle cx="29" cy="15" r="4.2" fill="#7a4b3a" />
      <path d="M23 26C23 21.5 25.5 19.5 29 19.5C32.5 19.5 35 21.5 35 26H23Z" fill="#e57373" />

      <rect x="13" y="17" width="8" height="9" rx="1" fill="#ffffff" stroke="#cfd8dc" strokeWidth="0.8" />
      <rect x="15" y="19" width="4" height="4" fill="#3c4043" />

      <rect x="6" y="26" width="40" height="18" rx="2.5" fill="#f9c74f" />
      <rect x="6" y="33" width="40" height="2" fill="#e6b036" />
      <circle cx="15" cy="46" r="6.5" fill="#ffffff" stroke="#8d6e63" strokeWidth="2" />
      <circle cx="15" cy="46" r="1.8" fill="#8d6e63" />
      <circle cx="37" cy="46" r="6.5" fill="#ffffff" stroke="#8d6e63" strokeWidth="2" />
      <circle cx="37" cy="46" r="1.8" fill="#8d6e63" />

      <circle cx="62" cy="14" r="4.5" fill="#6d4c41" />
      <path d="M55 20C55 18 57.5 17 62 17C66.5 17 69 18.5 69 22L67 34H57L55 20Z" fill="#4fc3f7" />
      <path d="M57 22L50 26" stroke="#4fc3f7" strokeWidth="3" strokeLinecap="round" />
      <rect x="46.5" y="23.5" width="3.5" height="5.5" rx="0.8" fill="#37474f" />
      <path d="M59 34L54 52" stroke="#1565c0" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M65 34L69 52" stroke="#1565c0" strokeWidth="3.2" strokeLinecap="round" />
    </g>
  </svg>
);

const CARD_SHELL =
  'rounded-[8px] bg-white border border-[#e0e3e7] flex items-center justify-center shrink-0 select-none overflow-hidden';

export const SliceBankCard: React.FC<{ className?: string }> = ({ className = 'w-[70px] h-[44px]' }) => (
  <div className={`${className} ${CARD_SHELL} flex-col px-1.5`}>
    <span className="text-[#9327cf] font-bold text-[16px] tracking-[-0.04em] leading-none font-display">
      slice
    </span>
    <span className="text-[#9327cf] text-[5.8px] font-medium tracking-[-0.01em] leading-tight mt-[1.5px] whitespace-nowrap">
      small finance bank
    </span>
  </div>
);

export const JioBankCard: React.FC<{ className?: string }> = ({ className = 'w-[70px] h-[44px]' }) => (
  <div className={`${className} ${CARD_SHELL}`}>
    <div className="w-[28px] h-[28px] rounded-full bg-[#1351b4] flex items-center justify-center">
      <span className="text-white font-bold text-[10.5px] tracking-tight leading-none font-display">
        Jio
      </span>
    </div>
  </div>
);

/**
 * State Bank of India (SBI) authentic keyhole emblem + SBI wordmark card
 */
export const SbiBankCard: React.FC<{ className?: string }> = ({ className = 'w-[70px] h-[44px]' }) => (
  <div className={`${className} ${CARD_SHELL} gap-1.5 px-1.5`}>
    <svg viewBox="0 0 28 28" className="w-[21px] h-[21px] shrink-0" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill="#00a9e0" />
      <circle cx="14" cy="14" r="4.2" fill="#ffffff" />
      <rect x="12.5" y="16" width="3" height="11.2" fill="#ffffff" />
    </svg>
    <span className="text-[#280071] font-extrabold text-[13.5px] tracking-[-0.02em] font-display leading-none">
      SBI
    </span>
  </div>
);

/**
 * HDFC Bank authentic red/blue window mark + HDFC wordmark card
 */
export const HdfcBankCard: React.FC<{ className?: string }> = ({ className = 'w-[70px] h-[44px]' }) => (
  <div className={`${className} ${CARD_SHELL} flex-col gap-0.5 px-1`}>
    <div className="flex items-center gap-1">
      <svg viewBox="0 0 22 22" className="w-[16px] h-[16px] shrink-0" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="20" height="20" rx="1.5" fill="#ed232a" />
        <rect x="5" y="5" width="12" height="12" fill="#ffffff" />
        <rect x="7.8" y="7.8" width="6.4" height="6.4" fill="#004c8f" />
        <rect x="9.6" y="1" width="2.8" height="4.2" fill="#ffffff" />
        <rect x="9.6" y="16.8" width="2.8" height="4.2" fill="#ffffff" />
        <rect x="1" y="9.6" width="4.2" height="2.8" fill="#ffffff" />
        <rect x="16.8" y="9.6" width="4.2" height="2.8" fill="#ffffff" />
      </svg>
      <span className="text-[#004c8f] font-extrabold text-[11px] tracking-[-0.02em] font-display leading-none">
        HDFC
      </span>
    </div>
    <span className="text-[#004c8f] text-[5.8px] font-bold tracking-[0.09em] leading-none">
      BANK
    </span>
  </div>
);

export const PresetGenericBankCard: React.FC<{
  brand: BankBrand;
  bankName?: string;
  customLogoDataUrl?: string;
  className?: string;
}> = ({ brand, bankName, customLogoDataUrl, className = 'w-[70px] h-[44px]' }) => {
  if (customLogoDataUrl) {
    return (
      <div className={`${className} ${CARD_SHELL} p-1`}>
        <img
          src={customLogoDataUrl}
          alt={bankName ? `${bankName} logo` : 'Bank logo'}
          className="w-full h-full object-contain rounded-[4px]"
        />
      </div>
    );
  }

  if (brand === 'icici') {
    return (
      <div className={`${className} ${CARD_SHELL} flex-col`}>
        <span className="text-[#b02a30] font-extrabold text-[12px] tracking-tight font-display leading-none">
          ICICI
        </span>
        <span className="text-[#f37021] text-[6.5px] font-bold tracking-[0.06em] mt-0.5 leading-none">
          BANK
        </span>
      </div>
    );
  }

  if (brand === 'axis') {
    return (
      <div className={`${className} ${CARD_SHELL} flex-col`}>
        <span className="text-[#97144d] font-extrabold text-[12px] tracking-tight font-display leading-none">
          AXIS
        </span>
        <span className="text-[#97144d] text-[6.5px] font-semibold tracking-[0.08em] mt-0.5 leading-none">
          BANK
        </span>
      </div>
    );
  }

  if (brand === 'pnb') {
    return (
      <div className={`${className} ${CARD_SHELL} bg-[#a20a3a]`}>
        <div className="w-full h-full bg-[#a20a3a] flex items-center justify-center">
          <span className="text-[#fbbc04] font-extrabold text-[13px] tracking-wide font-display leading-none">
            pnb
          </span>
        </div>
      </div>
    );
  }

  if (brand === 'kotak') {
    return (
      <div className={`${className} ${CARD_SHELL}`}>
        <span className="text-[#ed1c24] font-extrabold text-[12px] tracking-tight font-display leading-none">
          kotak
        </span>
      </div>
    );
  }

  const initials = (bankName || 'BANK')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className={`${className} ${CARD_SHELL} bg-gradient-to-br from-[#e8f0fe] to-[#d3e3fd]`}>
      <span className="text-[#0b57d0] font-bold text-[13px] font-display tracking-tight">
        {initials || 'BK'}
      </span>
    </div>
  );
};

export const BankLogoCard: React.FC<{
  brand: BankBrand;
  bankName?: string;
  customLogoDataUrl?: string;
  className?: string;
}> = ({ brand, bankName, customLogoDataUrl, className }) => {
  if (customLogoDataUrl) {
    return (
      <PresetGenericBankCard
        brand="custom"
        bankName={bankName}
        customLogoDataUrl={customLogoDataUrl}
        className={className}
      />
    );
  }
  if (brand === 'slice') return <SliceBankCard className={className} />;
  if (brand === 'jio') return <JioBankCard className={className} />;
  if (brand === 'sbi') return <SbiBankCard className={className} />;
  if (brand === 'hdfc') return <HdfcBankCard className={className} />;
  return <PresetGenericBankCard brand={brand} bankName={bankName} className={className} />;
};

export const UpiLogoMark: React.FC<{ className?: string; showCaption?: boolean }> = ({
  className = 'h-4',
  showCaption = false,
}) => (
  <div className="inline-flex flex-col items-center">
    <svg
      viewBox="0 0 74 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="UPI"
    >
      <text
        x="0"
        y="19"
        fill="#5f6368"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="800"
        fontStyle="italic"
        fontSize="20"
        letterSpacing="-0.5"
      >
        UPI
      </text>
      <path d="M46 4L56 12L46 20L50 12L46 4Z" fill="#f37021" />
      <path d="M54 4L64 12L54 20L58 12L54 4Z" fill="#0b874b" />
    </svg>
    {showCaption && (
      <span className="text-[6.2px] font-semibold tracking-[0.06em] text-[#5f6368] mt-[1px] whitespace-nowrap">
        UNIFIED PAYMENTS INTERFACE
      </span>
    )}
  </div>
);

export const PoweredByUpi: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex flex-col items-center justify-center select-none gap-0.5">
    <span className="text-[8.5px] font-medium tracking-[0.1em] text-[#5f6368]">POWERED BY</span>
    <UpiLogoMark className={compact ? 'h-3.5' : 'h-4'} showCaption />
  </div>
);

export const HdfcUpiLockup: React.FC = () => (
  <div className="flex items-center justify-center gap-3.5 py-1 select-none">
    <div className="flex items-center gap-1.5 border border-[#c4c7c5] rounded-[3px] px-2 py-0.5 bg-white">
      <span className="inline-flex w-3.5 h-3.5 bg-[#004c8f] items-center justify-center rounded-[1.5px]">
        <span className="w-1.5 h-1.5 bg-[#ed232a] block border border-white" />
      </span>
      <span className="text-[10px] font-bold tracking-[0.04em] text-[#1f3b70] font-display">
        HDFC BANK
      </span>
    </div>
    <span className="w-px h-5 bg-[#dadce0]" aria-hidden="true" />
    <div className="flex flex-col items-center">
      <span className="text-[7px] font-semibold tracking-[0.08em] text-[#5f6368] leading-none mb-0.5">
        POWERED BY
      </span>
      <UpiLogoMark className="h-3.5" />
    </div>
  </div>
);

export const GreenShieldCheck: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M10 1.75L3.25 4.4V9.45C3.25 13.75 6.13 17.64 10 18.75C13.87 17.64 16.75 13.75 16.75 9.45V4.4L10 1.75Z"
      fill="#188038"
    />
    <path
      d="M7.15 10.15L9.1 12.1L13.15 8.05"
      stroke="#ffffff"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ScallopedRupeeLoader: React.FC = () => (
  <div className="relative w-[124px] h-[124px] flex items-center justify-center select-none">
    <span className="absolute left-0 w-2 h-2 rounded-full bg-[#a8c7fa] animate-pulse" />
    <span
      className="absolute left-3.5 w-1.5 h-1.5 rounded-full bg-[#669df6] animate-pulse"
      style={{ animationDelay: '0.25s' }}
    />
    <svg
      viewBox="0 0 120 120"
      className="w-[96px] h-[96px] animate-gpay-spin-slow"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M60 7C65.4 7 69.2 11.4 74.2 13C79.2 14.6 84.8 12.2 89.1 15.4C93.4 18.6 93.7 24.6 96.9 28.9C100.1 33.2 106 34.8 107.6 39.8C109.2 44.8 106 50 106 55.3C106 60.6 110.1 65.2 108.5 70.2C106.9 75.2 100.9 76.7 97.8 81C94.6 85.3 94.3 91.4 90 94.5C85.7 97.7 80 95.3 75 96.9C70 98.5 66.2 103 60.9 103C55.6 103 51.8 98.5 46.8 96.9C41.8 95.3 36.1 97.7 31.8 94.5C27.5 91.4 27.2 85.3 24 81C20.9 76.7 14.9 75.2 13.3 70.2C11.7 65.2 15.8 60.6 15.8 55.3C15.8 50 12.6 44.8 14.2 39.8C15.8 34.8 21.7 33.2 24.9 28.9C28.1 24.6 28.4 18.6 32.7 15.4C37 12.2 42.6 14.6 47.6 13C52.6 11.4 54.6 7 60 7Z"
        fill="#d3e3fd"
      />
    </svg>
    <span className="absolute text-[36px] font-semibold text-[#1a73e8] font-display leading-none">
      ₹
    </span>
  </div>
);

export const PaidConfettiBadge: React.FC<{ settled: boolean }> = ({ settled }) => (
  <div className="relative w-[170px] h-[170px] flex items-center justify-center select-none">
    <svg
      viewBox="0 0 180 180"
      fill="none"
      className={`absolute inset-0 w-full h-full transition-all duration-700 ${
        settled ? 'opacity-0 scale-115' : 'opacity-100 scale-100'
      }`}
      aria-hidden="true"
    >
      <path d="M40 52L43 44L46 52L54 55L46 58L43 66L40 58L32 55L40 52Z" fill="#34a853" />
      <circle cx="98" cy="24" r="5" fill="#188038" />
      <rect x="69" y="29" width="4.5" height="10" rx="2" transform="rotate(-22 69 29)" fill="#ea4335" />
      <path d="M132 45C136 41 142 42 143 47" stroke="#4285f4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M148 70L151 64L154 70L160 73L154 76L151 82L148 76L142 73L148 70Z" fill="#fbbc04" />
      <path d="M148 112C154 112 155 120 149 122" stroke="#ea4335" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="131" y="139" width="4" height="9" rx="2" transform="rotate(-18 131 139)" fill="#1a73e8" />
      <path d="M104 148L107 142L110 148L116 151L110 154L107 160L104 154L98 151L104 148Z" fill="#fbbc04" />
      <circle cx="42" cy="116" r="4.5" fill="#fbbc04" />
      <rect x="27" y="84" width="10" height="4.5" rx="2" transform="rotate(-16 27 84)" fill="#4285f4" />
      <circle cx="71" cy="148" r="3.5" fill="#f28b82" />
    </svg>

    <span className="absolute w-[98px] h-[98px] rounded-full bg-[#1a73e8]/20 animate-gpay-pulse-ring" />

    <svg
      viewBox="0 0 120 120"
      className={`absolute w-[108px] h-[108px] transition-all duration-500 ${
        settled ? 'opacity-0 scale-90' : 'opacity-100 scale-100'
      }`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M60 7C65.4 7 69.2 11.4 74.2 13C79.2 14.6 84.8 12.2 89.1 15.4C93.4 18.6 93.7 24.6 96.9 28.9C100.1 33.2 106 34.8 107.6 39.8C109.2 44.8 106 50 106 55.3C106 60.6 110.1 65.2 108.5 70.2C106.9 75.2 100.9 76.7 97.8 81C94.6 85.3 94.3 91.4 90 94.5C85.7 97.7 80 95.3 75 96.9C70 98.5 66.2 103 60.9 103C55.6 103 51.8 98.5 46.8 96.9C41.8 95.3 36.1 97.7 31.8 94.5C27.5 91.4 27.2 85.3 24 81C20.9 76.7 14.9 75.2 13.3 70.2C11.7 65.2 15.8 60.6 15.8 55.3C15.8 50 12.6 44.8 14.2 39.8C15.8 34.8 21.7 33.2 24.9 28.9C28.1 24.6 28.4 18.6 32.7 15.4C37 12.2 42.6 14.6 47.6 13C52.6 11.4 54.6 7 60 7Z"
        fill="#a8c7fa"
      />
    </svg>

    <div className="relative w-[86px] h-[86px] rounded-full bg-gradient-to-b from-[#2c7ef2] to-[#1565d8] flex items-center justify-center shadow-[0_8px_24px_rgba(26,115,232,0.34)]">
      <svg viewBox="0 0 52 52" className="w-[44px] h-[44px]" fill="none" aria-hidden="true">
        <path
          d="M12.5 27.2L22 36.7L39.8 16.5"
          stroke="#ffffff"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-gpay-check"
        />
      </svg>
    </div>
  </div>
);

export const SnailCoinsIllustration: React.FC = () => (
  <svg
    viewBox="0 0 180 62"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-[164px] h-[56px] mx-auto select-none"
    aria-hidden="true"
  >
    <ellipse cx="32" cy="44" rx="5.5" ry="12" transform="rotate(-48 32 44)" fill="#d6f0db" />
    <ellipse cx="40" cy="40" rx="5" ry="13" transform="rotate(-16 40 40)" fill="#ceead6" />
    <ellipse cx="48" cy="44" rx="4.5" ry="10" transform="rotate(14 48 44)" fill="#e1f5e5" />

    <path
      d="M44 50H94C102 50 107 43 110 34C111.5 29.5 116 29 117.5 32.5C119 36 115 47 107 52C102 54.5 96 54.5 90 54.5H46C43 54.5 41.5 50 44 50Z"
      fill="#d3e3fd"
    />
    <path d="M111 31L114 23" stroke="#aecbfa" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M115 32L120 25" stroke="#aecbfa" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="114.2" cy="22" r="2" fill="#aecbfa" />
    <circle cx="120.5" cy="24.2" r="2" fill="#aecbfa" />

    <circle cx="77" cy="34" r="19" fill="#a8c7fa" />
    <text
      x="77"
      y="40.5"
      textAnchor="middle"
      fill="#4285f4"
      fontSize="19"
      fontWeight="600"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      ₹
    </text>

    <circle cx="131" cy="43" r="11" fill="#fef0c7" />
    <text
      x="131"
      y="47"
      textAnchor="middle"
      fill="#f9ab00"
      fontSize="11.5"
      fontWeight="600"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      ₹
    </text>

    <circle cx="156" cy="43" r="11" fill="#fde293" />
    <text
      x="156"
      y="47"
      textAnchor="middle"
      fill="#e37400"
      fontSize="11.5"
      fontWeight="600"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      ₹
    </text>
  </svg>
);
