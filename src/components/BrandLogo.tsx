"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";

interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-7 w-auto sm:h-8",
  md: "h-8 w-auto sm:h-9",
  lg: "h-10 w-auto sm:h-11",
} as const;

export function BrandLogo({
  variant = "light",
  size = "md",
  className,
}: BrandLogoProps) {
  const src = variant === "dark" ? "/logo-dark.png" : "/logo-light.png";

  return (
    <Image
      src={src}
      alt="workcalculator"
      width={574}
      height={160}
      priority
      unoptimized
      className={cn(
        "select-none object-contain object-left",
        SIZE_CLASSES[size],
        className
      )}
    />
  );
}
