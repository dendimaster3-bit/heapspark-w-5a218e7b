import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Heapspark Wing Emblem (Image 2)
 * 3 orange horizontal wing feathers + bottom swoop + right aerodynamic dome.
 * Completely transparent background (no white box).
 */
export const HeapsparkEmblem: React.FC<{
  className?: string;
  size?: number;
}> = ({ className, size = 32 }) => {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 140 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {/* Wing Feather 1 (Top) */}
      <path
        d="M 22 8 C 12 8 8 14 8 20 C 8 26 12 30 22 30 L 68 30 C 66 22 62 14 56 8 Z"
        fill="#FF5A00"
      />
      {/* Wing Feather 2 (Middle) */}
      <path
        d="M 24 38 C 14 38 10 44 10 50 C 10 56 14 60 24 60 L 76 60 C 76.5 52 75 45 71 38 Z"
        fill="#FF5A00"
      />
      {/* Wing Feather 3 (Lower) */}
      <path
        d="M 32 68 C 22 68 18 74 18 80 C 18 86 22 90 32 90 L 76 90 C 80 83 80 75 78 68 Z"
        fill="#FF5A00"
      />
      {/* Bottom Swoop Feather */}
      <path
        d="M 44 94 C 36 94 33 97 33 100 C 48 101 62 97 72 87 L 64 82 C 57 90 48 93 44 94 Z"
        fill="#FF5A00"
      />
      {/* Right Aerodynamic Crescent / Half-Moon Cap */}
      <path
        d="M 68 8 C 84 15 97 28 104 45 C 108 58 106 72 98 84 L 88 78 C 94 69 95 58 92 48 C 87 35 77 24 66 18 Z"
        fill="#FFFFFF"
        className="fill-white dark:fill-white"
      />
      <path
        d="M 78 16 C 96 28 108 47 108 70 C 108 73 107 77 106 80 C 114 69 116 55 113 41 C 109 25 96 11 78 4 Z"
        fill="#FFFFFF"
        opacity="0.85"
        className="fill-white dark:fill-white"
      />
    </svg>
  );
};

export const HeapsparkLogo: React.FC<LogoProps> = ({
  className,
  iconOnly = false,
  size = "md",
}) => {
  const iconSizes = {
    sm: 30,
    md: 38,
    lg: 48,
  };

  const textSizes = {
    sm: "text-base tracking-wider",
    md: "text-lg tracking-wider",
    lg: "text-2xl tracking-wider",
  };

  return (
    <div
      className={cn("inline-flex items-center gap-2 select-none", className)}
    >
      <HeapsparkEmblem size={iconSizes[size]} />
      {!iconOnly && (
        <span
          className={cn(
            "font-black uppercase text-white leading-none flex items-center tracking-tight",
            textSizes[size],
          )}
        >
          <span>HEAP</span>
          <span className="text-[#FF5A00]">SPARK</span>
        </span>
      )}
    </div>
  );
};
