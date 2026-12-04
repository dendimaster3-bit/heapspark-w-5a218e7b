import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Heapspark Wing Emblem
 * Exact vector recreation from official brand artwork (Image 1):
 * - 3 orange wing feathers on the left (#FF5A00)
 * - 1 deep navy blue dome on the upper right (#1D245A)
 * - 1 orange curved crescent feather on the lower right (#FF5A00)
 * - Clean curved negative space stem separating the segments
 * - Completely transparent background (no box, no wrapper)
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
      {/* Wing Feather 1 (Top Left) */}
      <path
        d="M 14 6 C 6 6 1 11 1 17 C 1 23 6 28 14 28 L 76 28 C 73 20 68 12 60 6 Z"
        fill="#FF5A00"
      />
      {/* Wing Feather 2 (Middle Left) */}
      <path
        d="M 22 36 C 14 36 9 41 9 47 C 9 53 14 58 22 58 L 86 58 C 86 50 83 43 79 36 Z"
        fill="#FF5A00"
      />
      {/* Wing Feather 3 (Bottom Left - half-oval belly) */}
      <path
        d="M 34 66 C 26 66 22 71 22 77 C 22 84 32 90 48 90 C 64 90 76 82 85 68 L 85 66 Z"
        fill="#FF5A00"
      />
      {/* Upper Right Aerodynamic Dome (Deep Navy Blue) */}
      <path
        d="M 76 1 C 96 1 120 12 133 31 C 137 38 139 46 139 54 L 97 54 C 97 45 93 32 87 20 C 84 13 80 6 76 1 Z"
        fill="#1D245A"
      />
      {/* Lower Right Crescent Feather (Orange) */}
      <path
        d="M 103 62 L 139 62 C 139 72 133 83 121 91 C 110 98 97 100 87 100 C 76 100 70 94 73 88 C 77 82 87 75 97 70 C 102 67 103 64 103 62 Z"
        fill="#FF5A00"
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
