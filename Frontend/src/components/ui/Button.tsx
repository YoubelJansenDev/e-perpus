"use client";

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline-accent" | "ghost";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[#294BB8] text-white hover:bg-[#1F3C96] disabled:bg-[#8BA0DB] border border-transparent",
  secondary:
    "bg-white text-[#172349] border border-[#DCE1EC] hover:bg-[#EDF1FF] disabled:opacity-60",
  "outline-accent":
    "bg-white text-[#294BB8] border border-[#DCE1EC] hover:bg-[#EDF1FF] disabled:opacity-60",
  ghost:
    "bg-transparent text-[#55617C] hover:text-[#172349] hover:bg-[#EDF0F7] border border-transparent",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3.5 py-2 text-[13px] rounded-[10px]",
  md: "px-4.5 py-2.5 text-[14px] rounded-[10px]",
  lg: "px-5 py-3 text-[15px] rounded-[10px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294BB8] disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
