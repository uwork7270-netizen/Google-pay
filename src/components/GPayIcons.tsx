import React from 'react';

interface IconProps {
  className?: string;
}

/** Bold QR scanner icon matching GPay quick tile & Scan QR FAB */
export const GPayScanQrIcon: React.FC<IconProps> = ({ className = 'w-[28px] h-[28px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* 4 bold outer corner brackets */}
    <path
      d="M3 8V5.5C3 4.12 4.12 3 5.5 3H8M16 3H18.5C19.88 3 21 4.12 21 5.5V8M21 16V18.5C21 19.88 19.88 21 18.5 21H16M8 21H5.5C4.12 21 3 19.88 3 18.5V16"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Bold mini QR blocks */}
    <rect x="6.5" y="6.5" width="4.2" height="4.2" rx="0.8" stroke="currentColor" strokeWidth="1.9" />
    <rect x="13.3" y="6.5" width="4.2" height="4.2" rx="0.8" stroke="currentColor" strokeWidth="1.9" />
    <rect x="6.5" y="13.3" width="4.2" height="4.2" rx="0.8" stroke="currentColor" strokeWidth="1.9" />
    <rect x="13" y="13" width="2.2" height="2.2" rx="0.4" fill="currentColor" />
    <rect x="15.8" y="15.8" width="2.2" height="2.2" rx="0.4" fill="currentColor" />
    <rect x="15.8" y="13" width="2.2" height="2.2" rx="0.4" fill="currentColor" />
  </svg>
);

/** Bold Pay anyone person outline */
export const GPayPayAnyoneIcon: React.FC<IconProps> = ({ className = 'w-[28px] h-[28px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="8" r="3.8" stroke="currentColor" strokeWidth="2.35" />
    <path
      d="M5 19.5C5 16.4 8.1 14.5 12 14.5C15.9 14.5 19 16.4 19 19.5C19 20.05 18.55 20.5 18 20.5H6C5.45 20.5 5 20.05 5 19.5Z"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinejoin="round"
    />
  </svg>
);

/** Bold Bank transfer temple with bottom-right arrow */
export const GPayBankTransferIcon: React.FC<IconProps> = ({ className = 'w-[28px] h-[28px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M3.5 9.2L11.5 4.5L19.5 9.2H3.5Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M6.2 9.5V16M11.5 9.5V16M16.8 9.5V12.2M3.5 16.5H12.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M14.2 17H20.5M20.5 17L17.8 14.3M20.5 17L17.8 19.7"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Bold Mobile recharge tile icon (phone with ₹ + lightning bolt at bottom-right) */
export const GPayMobileRechargeActionIcon: React.FC<IconProps> = ({ className = 'w-[28px] h-[28px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M15.5 12V5.2C15.5 4.1 14.6 3.2 13.5 3.2H7.2C6.1 3.2 5.2 4.1 5.2 5.2V18.8C5.2 19.9 6.1 20.8 7.2 20.8H13.5C14.15 20.8 14.72 20.48 15.08 20"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Bold Rupee mark inside phone */}
    <path
      d="M8.3 8.2H12.7M8.3 10.6H12.7M10.8 8.2C11.9 8.2 12.1 11.4 9.5 12.2L12.3 15.6"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Crisp lightning bolt bottom-right */}
    <path
      d="M18.6 13.2L15.4 17.5H17.9L16.7 21.4L20.3 16.7H17.8L18.6 13.2Z"
      fill="currentColor"
    />
  </svg>
);

/** Solid blue bank icon for Bank Balance pill */
export const GPayBankSolidIcon: React.FC<IconProps> = ({ className = 'w-[21px] h-[21px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 3L3 8V10H21V8L12 3Z" fill="currentColor" />
    <rect x="5" y="11.5" width="2.4" height="6.2" rx="0.5" fill="currentColor" />
    <rect x="10.8" y="11.5" width="2.4" height="6.2" rx="0.5" fill="currentColor" />
    <rect x="16.6" y="11.5" width="2.4" height="6.2" rx="0.5" fill="currentColor" />
    <rect x="3" y="18.8" width="18" height="2.4" rx="0.8" fill="currentColor" />
  </svg>
);

/** Bold counterclockwise history clock icon (Transactions pill & Manage your money) */
export const GPayHistoryClockIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.2 12A7.8 7.8 0 1 0 6.5 6.45L4 8.8"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 4.8V8.8H8"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 7.8V12.2L15 13.9"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Colorful flat UPI Lite rocket icon matching screenshot */
export const GPayUpiLiteRocketIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M14.5 4.2C17.4 3.6 19.6 3.9 20.1 4.4C20.6 4.9 20.9 7.1 20.3 10C19.6 13.1 17.5 15.8 14.5 17.6L11.2 14.3L7.1 10.2C8.9 7.2 11.4 4.9 14.5 4.2Z"
      fill="#1a73e8"
    />
    <circle cx="15.3" cy="9.2" r="2.1" fill="#ffffff" />
    <path d="M7.3 10.4L4.2 11.4L6.8 14.2L8.6 12.1L7.3 10.4Z" fill="#fbbc04" />
    <path d="M14.3 17.4L13.3 20.5L10.5 17.9L12.6 16.1L14.3 17.4Z" fill="#fbbc04" />
    <path d="M6.3 15.5C5 16.5 4.5 18.2 4.6 19.9C6.3 20 8 19.5 9 18.2L6.3 15.5Z" fill="#ea4335" />
  </svg>
);

/** Bold Self transfer icon (person + right arrow bottom-left) */
export const GPaySelfTransferIcon: React.FC<IconProps> = ({ className = 'w-[24px] h-[24px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12.8" cy="7.8" r="3.4" stroke="currentColor" strokeWidth="2.3" />
    <path
      d="M19.5 19C19.5 16.2 16.6 14.3 12.8 14.3C11.4 14.3 10.1 14.6 9.1 15.1"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    <path
      d="M4.5 17.5H11.5M11.5 17.5L8.9 14.9M11.5 17.5L8.9 20.1"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Bold Mobile recharge bill icon (phone with lightning bolt inside) */
export const GPayMobileBoltIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="6.5" y="3" width="11" height="18" rx="2" stroke="currentColor" strokeWidth="2.3" />
    <path d="M10.2 5.6H13.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M12.7 8.4L9.7 12.6H12L11.2 16.3L14.5 11.8H12.2L12.7 8.4Z" fill="currentColor" />
  </svg>
);

/** Bold DTH / Cable TV icon */
export const GPayDthTvIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="11.5" rx="2" stroke="currentColor" strokeWidth="2.3" />
    <path d="M8.5 19.8H15.5M12 16.5V19.8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

/** Bold Electricity lightbulb icon */
export const GPayElectricityIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M9 14.5C7.2 13.3 6 11.4 6 9.2A6 6 0 1 1 18 9.2C18 11.4 16.8 13.3 15 14.5V16.8C15 17.4 14.5 17.9 13.9 17.9H10.1C9.5 17.9 9 17.4 9 16.8V14.5Z"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <path d="M10 20.6H14" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M12 9V13.8M10.2 10.6L12 12L13.8 10.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Bold FASTag car with RFID signal arcs on top */
export const GPayFastagIcon: React.FC<IconProps> = ({ className = 'w-[26px] h-[26px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M8.5 5.2C10.5 3.6 13.5 3.6 15.5 5.2M10.1 7.6C11.2 6.7 12.8 6.7 13.9 7.6"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M6.5 14.2L7.7 10.8C8 10 8.7 9.5 9.6 9.5H14.4C15.3 9.5 16 10 16.3 10.8L17.5 14.2"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="5.5" y="13.8" width="13" height="5.2" rx="1.6" stroke="currentColor" strokeWidth="2.2" />
    <circle cx="8.5" cy="16.4" r="1.05" fill="currentColor" />
    <circle cx="15.5" cy="16.4" r="1.05" fill="currentColor" />
    <path d="M7 19V20.8M17 19V20.8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

/** Bold Postpaid mobile icon (phone with ₹ inside) */
export const GPayPostpaidIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="6.5" y="3" width="11" height="18" rx="2" stroke="currentColor" strokeWidth="2.3" />
    <path d="M10.2 5.6H13.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M9.7 9.4H14.3M9.7 11.7H14.3M12.3 9.4C13.5 9.4 13.7 12.5 10.9 13.4L13.9 16.6"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Bold Broadband / Landline router icon */
export const GPayBroadbandIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="13.5" width="16" height="6" rx="1.8" stroke="currentColor" strokeWidth="2.25" />
    <circle cx="8" cy="16.5" r="1.1" fill="currentColor" />
    <circle cx="11.5" cy="16.5" r="1.1" fill="currentColor" />
    <circle cx="15" cy="16.5" r="1.1" fill="currentColor" />
    <path d="M16.5 13.5V9.5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
    <path
      d="M13.2 6.8C15 5.1 18 5.1 19.8 6.8M14.7 8.8C15.7 7.9 17.3 7.9 18.3 8.8"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

/** Bold Google Play monochrome triangle icon matching screenshot */
export const GPayGooglePlayIcon: React.FC<IconProps> = ({ className = 'w-[24px] h-[24px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.5 4.2C5.2 4.5 5 4.9 5 5.4V18.6C5 19.1 5.2 19.5 5.5 19.8L13.1 12L5.5 4.2Z"
      fill="currentColor"
    />
    <path
      d="M15.6 9.5L7.1 4.6L13.8 11.3L15.6 9.5Z"
      fill="currentColor"
    />
    <path
      d="M13.8 12.7L7.1 19.4L15.6 14.5L13.8 12.7Z"
      fill="currentColor"
    />
    <path
      d="M16.7 10.2L14.7 12L16.7 13.8L19.5 12.2C20.2 11.8 20.2 11 19.5 10.6L16.7 10.2Z"
      fill="currentColor"
    />
  </svg>
);

/** Bold Flex credit card icon with shield badge */
export const GPayFlexCardIcon: React.FC<IconProps> = ({ className = 'w-[26px] h-[26px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M11 17.5H5.2C4.1 17.5 3.2 16.6 3.2 15.5V7.5C3.2 6.4 4.1 5.5 5.2 5.5H17.8C18.9 5.5 19.8 6.4 19.8 7.5V10.5"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M3.5 9.6H19.5" stroke="currentColor" strokeWidth="2.25" />
    <path
      d="M16.5 12L20.5 13.7V16.8C20.5 18.8 18.8 20.4 16.5 21C14.2 20.4 12.5 18.8 12.5 16.8V13.7L16.5 12Z"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="16.5" cy="16.5" r="1.4" fill="currentColor" />
  </svg>
);

/** Bold Personal loan money bag icon */
export const GPayPersonalLoanIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M9.2 7.5L7.8 4.6H16.2L14.8 7.5"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.5 7.6C6.4 9.2 5 12.5 5 15.6C5 18.4 7.2 20 12 20C16.8 20 19 18.4 19 15.6C19 12.5 17.6 9.2 14.5 7.6H9.5Z"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="14.2" r="1.8" fill="currentColor" />
  </svg>
);

/** Bold CIBIL speedometer gauge icon */
export const GPayCibilGaugeIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 16.8A8.2 8.2 0 1 1 19.5 16.8"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
    />
    <path d="M12 14.8L16.3 10.5" stroke="currentColor" strokeWidth="2.35" strokeLinecap="round" />
    <circle cx="12" cy="14.8" r="1.7" fill="currentColor" />
    <path d="M5.5 17.5H18.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/** Bold Trophy with star for Rewards */
export const GPayRewardsTrophyIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M7.2 4.8H16.8V10.6C16.8 13.2 14.7 15.2 12 15.2C9.3 15.2 7.2 13.2 7.2 10.6V4.8Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M7.2 6.8H4.5V8.8C4.5 10.4 5.7 11.6 7.2 11.6M16.8 6.8H19.5V8.8C19.5 10.4 18.3 11.6 16.8 11.6"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M12 15.2V19.2M8.5 19.4H15.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M12 7.6L12.7 9.1L14.3 9.3L13.1 10.4L13.4 12L12 11.2L10.6 12L10.9 10.4L9.7 9.3L11.3 9.1L12 7.6Z" fill="currentColor" />
  </svg>
);

/** Bold Scalloped % badge for Offers */
export const GPayOffersBadgeIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.2L14.3 4.8L17.1 4.6L18.1 7.2L20.5 8.8L20 11.6L21.1 14.2L19.1 16.2L18.8 19L16 19.4L14 21.4L11.4 20.3L8.8 21.4L6.8 19.4L4 19L3.7 16.2L1.7 14.2L2.8 11.6L2.3 8.8L4.7 7.2L5.7 4.6L8.5 4.8L12 3.2Z"
      stroke="currentColor"
      strokeWidth="2.05"
      strokeLinejoin="round"
    />
    <path d="M9.2 15L14.8 9.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="9.6" cy="9.8" r="1.3" fill="currentColor" />
    <circle cx="14.4" cy="14.6" r="1.3" fill="currentColor" />
  </svg>
);

/** Bold Referrals envelope icon */
export const GPayReferralsMailIcon: React.FC<IconProps> = ({ className = 'w-[25px] h-[25px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.2 9.5L12 4.5L19.8 9.5V18.2C19.8 19.1 19.1 19.8 18.2 19.8H5.8C4.9 19.8 4.2 19.1 4.2 18.2V9.5Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M4.5 9.8L12 14.5L19.5 9.8" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
    <circle cx="12" cy="10.2" r="1.35" fill="currentColor" />
  </svg>
);

/** Flat illustrated Tick & Earn circular badge matching Screenshot 1 */
export const GPayTickAndEarnArt: React.FC<{ className?: string }> = ({ className = 'w-[56px] h-[56px]' }) => (
  <svg viewBox="0 0 60 60" fill="none" className={className} aria-hidden="true">
    <circle cx="30" cy="30" r="29" fill="#74c3f9" />
    <circle cx="30" cy="30" r="29" stroke="#d9edfd" strokeWidth="1.5" />
    {/* Soft light sparkles */}
    <path d="M13 18L14.2 15L15.4 18L18.4 19.2L15.4 20.4L14.2 23.4L13 20.4L10 19.2L13 18Z" fill="#e1f3fe" />
    <path d="M46 25L46.9 23L47.8 25L49.8 25.9L47.8 26.8L46.9 28.8L46 26.8L44 25.9L46 25Z" fill="#e1f3fe" />
    {/* Coins */}
    <circle cx="14" cy="33" r="4.2" fill="#fbbc04" />
    <circle cx="14" cy="33" r="2.6" fill="#fdd663" />
    <circle cx="47" cy="38" r="4.5" fill="#fbbc04" />
    <circle cx="47" cy="38" r="2.8" fill="#fdd663" />
    {/* Smartphone */}
    <rect x="21" y="13" width="21" height="33" rx="3.5" fill="#ffffff" stroke="#3c4043" strokeWidth="1.4" />
    <rect x="28" y="15.5" width="7" height="1.4" rx="0.7" fill="#dadce0" />
    {/* Blue check circle on phone */}
    <circle cx="31.5" cy="29" r="7.5" fill="#1a73e8" />
    <path d="M28 29.2L30.4 31.6L35.2 26.6" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    {/* Hand holding phone */}
    <path d="M15 54L19 36C19.6 33.8 21.5 32.8 23.2 33.6C24.8 34.4 25.2 36.4 24.4 38.4L23.5 41L29 45.5L26 57.5C22 57.2 18 55.8 15 54Z" fill="#f49d6e" />
  </svg>
);

/** Bold Bank outline icon for Manage your money */
export const GPayBankOutlineIcon: React.FC<IconProps> = ({ className = 'w-[24px] h-[24px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M3.5 9.2L12 4.2L20.5 9.2H3.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    <path
      d="M6.2 9.8V16.8M12 9.8V16.8M17.8 9.8V16.8M3.5 19.5H20.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

/** Solid bold Home icon matching screenshot bottom bar */
export const GPayHomeFilledIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 3.2L3.5 10.2V20.5C3.5 21.05 3.95 21.5 4.5 21.5H9.5V14.8H14.5V21.5H19.5C20.05 21.5 20.5 21.05 20.5 20.5V10.2L12 3.2Z" />
  </svg>
);

/** Bold outline Home icon when inactive */
export const GPayHomeOutlineIcon: React.FC<IconProps> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.2 10.4L12 3.8L19.8 10.4V19.6C19.8 20.15 19.35 20.6 18.8 20.6H14.4V14.5H9.6V20.6H5.2C4.65 20.6 4.2 20.15 4.2 19.6V10.4Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);
