interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-[10px] bg-[#EDF0F7] ${className}`}
      aria-hidden="true"
    />
  );
}
