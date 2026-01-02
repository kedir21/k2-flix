import { cn } from "@/lib/utils";

interface MediaCardSkeletonProps {
  size?: "sm" | "md" | "lg";
}

export const MediaCardSkeleton = ({ size = "md" }: MediaCardSkeletonProps) => {
  const sizeClasses = {
    sm: "w-28 min-w-[7rem]",
    md: "w-36 min-w-[9rem]",
    lg: "w-44 min-w-[11rem]",
  };

  return (
    <div className={cn("flex flex-col gap-2", sizeClasses[size])}>
      <div className="aspect-[2/3] rounded-xl shimmer" />
      <div className="space-y-2 px-1">
        <div className="h-4 w-full rounded shimmer" />
        <div className="h-3 w-16 rounded shimmer" />
      </div>
    </div>
  );
};

export const MediaCarouselSkeleton = () => {
  return (
    <section className="space-y-4">
      <div className="px-4">
        <div className="h-6 w-32 rounded shimmer" />
      </div>
      <div className="flex gap-3 overflow-hidden px-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <MediaCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
};

export const HeroSkeleton = () => {
  return (
    <div className="relative h-[70vh] min-h-[500px] bg-secondary animate-pulse">
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute bottom-20 left-4 md:left-8 space-y-4 max-w-xl">
        <div className="h-6 w-20 rounded-full shimmer" />
        <div className="h-12 w-64 md:w-96 rounded shimmer" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded shimmer" />
          <div className="h-4 w-3/4 rounded shimmer" />
        </div>
        <div className="flex gap-3 pt-2">
          <div className="h-11 w-32 rounded-lg shimmer" />
          <div className="h-11 w-32 rounded-lg shimmer" />
        </div>
      </div>
    </div>
  );
};
