type BadgeTone = "success" | "warning" | "error" | "info" | "neutral";

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  success: "bg-[#E3F3EB] text-[#21664F]",
  warning: "bg-[#FFEBD9] text-[#945527]",
  error: "bg-[#FBE3E3] text-[#922C38]",
  info: "bg-[#EDF1FF] text-[#294BB8]",
  neutral: "bg-[#EDF0F7] text-[#55617C]",
};

export function Badge({ tone = "info", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold leading-none ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
