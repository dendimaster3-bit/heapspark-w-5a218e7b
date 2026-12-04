import React from "react";

// Reusable 4-point HeapSpark star
const Spark = ({
  x = 24,
  y = 4,
  size = 6,
  color = "#F59E0B",
}: {
  x?: number | string;
  y?: number | string;
  size?: number | string;
  color?: string;
}) => {
  const nx = Number(x);
  const ny = Number(y);
  const ns = Number(size);
  return (
    <path
      d={`M ${nx} ${ny - ns} Q ${nx} ${ny} ${nx + ns} ${ny} Q ${nx} ${ny} ${nx} ${ny + ns} Q ${nx} ${ny} ${nx - ns} ${ny} Z`}
      fill={color}
    />
  );
};

// Cute glossy eyes
const Eye = ({
  cx,
  cy,
  r = 2.5,
}: {
  cx: number | string;
  cy: number | string;
  r?: number | string;
}) => {
  const ncx = Number(cx);
  const ncy = Number(cy);
  const nr = Number(r);
  return (
    <g>
      <circle cx={ncx} cy={ncy} r={nr} fill="#0F172A" />
      <circle
        cx={ncx + nr * 0.35}
        cy={ncy - nr * 0.35}
        r={nr * 0.4}
        fill="#FFFFFF"
      />
    </g>
  );
};

interface BotProps {
  className?: string;
  size?: number;
}

// 1. Explore Bot (#10B981) - Cute round green head with antenna & spark
export const ExploreBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Antenna stalk & ball */}
    <path
      d="M 18 10 L 18 5"
      stroke="#059669"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="18" cy="4" r="2.2" fill="#10B981" />
    <Spark x={24} y={5} size={3.5} color="#FBBF24" />
    {/* Body */}
    <circle cx="18" cy="21" r="12" fill="#10B981" />
    {/* Glossy highlight */}
    <ellipse cx="14" cy="14" rx="4" ry="2" fill="#34D399" opacity="0.6" />
    {/* Eyes */}
    <Eye cx={14} cy={20} r={2.4} />
    <Eye cx={22} cy={20} r={2.4} />
    {/* Cute smile */}
    <path
      d="M 16.5 24 Q 18 25.5 19.5 24"
      stroke="#065F46"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// 2. Jobs Bot (#2563EB) - Blue briefcase with handle & spark
export const JobsBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Handle */}
    <path
      d="M 13 11 C 13 7.5 23 7.5 23 11"
      stroke="#1D4ED8"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
    <Spark x={27} y={6} size={3.5} color="#FBBF24" />
    {/* Briefcase Body */}
    <rect x="6" y="11" width="24" height="19" rx="5" fill="#2563EB" />
    {/* Accent belt / latch */}
    <rect x="6" y="15" width="24" height="1.8" fill="#1D4ED8" opacity="0.4" />
    <rect x="16" y="14" width="4" height="3.5" rx="1" fill="#93C5FD" />
    {/* Eyes */}
    <Eye cx={13} cy={22} r={2.2} />
    <Eye cx={23} cy={22} r={2.2} />
  </svg>
);

// 3. For Sale Bot (#F97316) - Orange price tag with hole & spark
export const ForSaleBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={28} y={6} size={3.5} color="#FBBF24" />
    {/* Tag shape */}
    <path
      d="M 18 5 L 28 13 L 28 29 C 28 30.5 26.8 31.7 25.3 31.7 L 10.7 31.7 C 9.2 31.7 8 30.5 8 29 L 8 13 Z"
      fill="#F97316"
    />
    {/* Tag hole */}
    <circle cx="18" cy="11" r="2.5" fill="#C2410C" />
    {/* Eyes */}
    <Eye cx={14} cy={21} r={2.3} />
    <Eye cx={22} cy={21} r={2.3} />
    {/* Cute smile */}
    <path
      d="M 16.5 25.5 Q 18 26.8 19.5 25.5"
      stroke="#7C2D12"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// 4. Launchpad Bot (#8B5CF6) - Purple rocket with fins & spark
export const LaunchpadBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={27} y={6} size={3.5} color="#FBBF24" />
    {/* Left & Right Fins */}
    <path d="M 10 24 L 5 29 C 5 29 10 30 12 28 Z" fill="#6D28D9" />
    <path d="M 26 24 L 31 29 C 31 29 26 30 24 28 Z" fill="#6D28D9" />
    {/* Rocket body */}
    <path
      d="M 18 4 C 13 12 11 23 11 29 C 15 30.5 21 30.5 25 29 C 25 23 23 12 18 4 Z"
      fill="#8B5CF6"
    />
    {/* Eyes */}
    <Eye cx={15.5} cy={19} r={2.2} />
    <Eye cx={20.5} cy={19} r={2.2} />
    {/* Cute smile */}
    <path
      d="M 16.8 23 Q 18 24 19.2 23"
      stroke="#4C1D95"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// 5. For Businesses Bot (#334155) - Slate skyscraper with windows & spark
export const ForBusinessesBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={28} y={7} size={3.5} color="#FBBF24" />
    {/* Building body */}
    <rect x="9" y="8" width="18" height="24" rx="4" fill="#334155" />
    {/* Little top windows */}
    <rect x="12" y="11" width="3.2" height="3.2" rx="1" fill="#94A3B8" />
    <rect x="20.8" y="11" width="3.2" height="3.2" rx="1" fill="#94A3B8" />
    {/* Eyes */}
    <Eye cx={14.5} cy={20} r={2.2} />
    <Eye cx={21.5} cy={20} r={2.2} />
    {/* Door */}
    <rect x="16" y="27" width="4" height="5" rx="1" fill="#1E293B" />
  </svg>
);

// 6. Smart Website Bot (#06B6D4) - Cyan browser window with 3 dots & spark
export const SmartWebsiteBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={28} y={6} size={3.5} color="#FBBF24" />
    {/* Browser window body */}
    <rect x="6" y="9" width="24" height="21" rx="4" fill="#06B6D4" />
    {/* Top bar */}
    <path
      d="M 6 13 C 6 10.8 7.8 9 10 9 L 26 9 C 28.2 9 30 10.8 30 13 L 30 15 L 6 15 Z"
      fill="#0891B2"
    />
    {/* 3 browser dots */}
    <circle cx="10" cy="12" r="1.2" fill="#E0F2FE" />
    <circle cx="13.5" cy="12" r="1.2" fill="#E0F2FE" />
    <circle cx="17" cy="12" r="1.2" fill="#E0F2FE" />
    {/* Eyes */}
    <Eye cx={13.5} cy={22} r={2.3} />
    <Eye cx={22.5} cy={22} r={2.3} />
    {/* Smile */}
    <path
      d="M 16.5 25.5 Q 18 26.8 19.5 25.5"
      stroke="#164E63"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// 7. Categories Bot (#EC4899) - Pink modular robot with 3 side blocks & spark
export const CategoriesBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Antenna */}
    <path
      d="M 16 11 L 16 7"
      stroke="#BE185D"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Spark x={16} y={5} size={3.5} color="#FBBF24" />
    {/* Head block */}
    <rect x="7" y="11" width="18" height="19" rx="4.5" fill="#EC4899" />
    {/* 3 side category blocks */}
    <rect x="27" y="12" width="4.5" height="4" rx="1.5" fill="#F472B6" />
    <rect x="27" y="18.5" width="4.5" height="4" rx="1.5" fill="#F472B6" />
    <rect x="27" y="25" width="4.5" height="4" rx="1.5" fill="#F472B6" />
    {/* Eyes */}
    <Eye cx={12} cy={19} r={2.2} />
    <Eye cx={20} cy={19} r={2.2} />
  </svg>
);

// 8. Location Bot (#EF4444) - Red map pin with eyes & spark
export const LocationBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={27} y={6} size={3.5} color="#FBBF24" />
    {/* Map Pin Path */}
    <path
      d="M 18 5 C 11.5 5 7 10 7 16 C 7 24 18 32 18 32 C 18 32 29 24 29 16 C 29 10 24.5 5 18 5 Z"
      fill="#EF4444"
    />
    {/* Eyes */}
    <Eye cx={14} cy={15} r={2.3} />
    <Eye cx={22} cy={15} r={2.3} />
    {/* Smile */}
    <path
      d="M 16.5 19 Q 18 20.2 19.5 19"
      stroke="#991B1B"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// 9. Partners Bot (#84CC16) - Two lime-green friendly buddies side-by-side & spark
export const PartnersBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={25} y={8} size={3.5} color="#FBBF24" />
    {/* Left Buddy */}
    <circle cx="13" cy="20" r="8.5" fill="#84CC16" />
    {/* Right Buddy */}
    <circle cx="23" cy="18.5" r="8" fill="#65A30D" />
    {/* Left Buddy Eyes */}
    <Eye cx={10} cy={19.5} r={1.9} />
    <Eye cx={16} cy={19.5} r={1.9} />
    {/* Right Buddy Eyes */}
    <Eye cx={21} cy={17.5} r={1.8} />
    <Eye cx={26} cy={17.5} r={1.8} />
  </svg>
);

// 10. Referrals Bot (#FBBF24) - Amber speech bubble with cute eyes & spark
export const ReferralsBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={27} y={6} size={3.5} color="#D97706" />
    {/* Speech Bubble */}
    <path
      d="M 9 9 C 9 6.8 10.8 5 13 5 L 25 5 C 27.2 5 29 6.8 29 9 L 29 22 C 29 24.2 27.2 26 25 26 L 14 26 L 8 31 L 9 24 C 9 24 9 23 9 22 Z"
      fill="#FBBF24"
    />
    {/* Eyes */}
    <Eye cx={15.5} cy={15} r={2.3} />
    <Eye cx={23.5} cy={15} r={2.3} />
    {/* Smile */}
    <path
      d="M 18 19 Q 19.5 20.3 21 19"
      stroke="#92400E"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// 11. Advertisers Bot (#B45309) - Warm brown megaphone with eyes & spark
export const AdvertisersBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={27} y={6} size={3.5} color="#FBBF24" />
    {/* Megaphone body */}
    {/* Back bell / mouthpiece */}
    <ellipse cx="10" cy="19" rx="2" ry="5.5" fill="#78350F" />
    {/* Cone */}
    <path d="M 10 14 L 25 8 L 25 30 L 10 24 Z" fill="#B45309" />
    {/* Front rim */}
    <ellipse cx="25" cy="19" rx="2" ry="11" fill="#D97706" />
    {/* Handle */}
    <path
      d="M 13 23 L 13 31 C 13 32 15 32 15 31 L 16 24"
      stroke="#78350F"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Eyes on the cone */}
    <Eye cx={17} cy={17} r={2.1} />
    <Eye cx={22} cy={17} r={2.1} />
  </svg>
);

// 12. Reviews Bot (#6366F1) - Purple star with eyes & spark
export const ReviewsBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={28} y={6} size={3.5} color="#FBBF24" />
    {/* 5-pointed cute star */}
    <path
      d="M 18 6 C 18.5 6 19.1 7.2 19.5 8.2 L 20.8 11.5 C 21.2 12.4 22.2 13.1 23.2 13.2 L 26.8 13.5 C 28.1 13.6 28.6 15.2 27.6 16.1 L 24.9 18.5 C 24.1 19.2 23.8 20.3 24.1 21.3 L 24.9 24.8 C 25.2 26 23.9 27 22.8 26.3 L 19.7 24.4 C 18.8 23.9 17.7 23.9 16.8 24.4 L 13.7 26.3 C 12.6 27 11.3 26 11.6 24.8 L 12.4 21.3 C 12.7 20.3 12.4 19.2 11.6 18.5 L 8.9 16.1 C 7.9 15.2 8.4 13.6 9.7 13.5 L 13.3 13.2 C 14.3 13.1 15.3 12.4 15.7 11.5 L 17 8.2 C 17.4 7.2 18 6 18 6 Z"
      fill="#6366F1"
    />
    {/* Eyes */}
    <Eye cx={15} cy={17.5} r={2.1} />
    <Eye cx={21} cy={17.5} r={2.1} />
    {/* Smile */}
    <path
      d="M 16.5 21 Q 18 22 19.5 21"
      stroke="#312E81"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

// 13. Contact Bot (#14B8A6) - Teal envelope with eyes & spark
export const ContactBot: React.FC<BotProps> = ({
  className = "w-7 h-7",
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <Spark x={27} y={6} size={3.5} color="#FBBF24" />
    {/* Envelope Body */}
    <rect x="7" y="11" width="22" height="17" rx="3.5" fill="#14B8A6" />
    {/* Envelope Flap */}
    <path
      d="M 7.5 12.5 L 18 20.5 L 28.5 12.5"
      stroke="#0D9488"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Eyes */}
    <Eye cx={14} cy={18.5} r={2.1} />
    <Eye cx={22} cy={18.5} r={2.1} />
    {/* Smile */}
    <path
      d="M 16.5 22.5 Q 18 23.5 19.5 22.5"
      stroke="#042F2E"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);
