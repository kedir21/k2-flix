import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Movie, TVShow } from "@/lib/tmdb";
import { MediaCard } from "./MediaCard";
import { cn } from "@/lib/utils";

interface MediaCarouselProps {
  title: string;
  items: (Movie | TVShow)[];
  type: "movie" | "tv";
  seeAllLink?: string;
  cardSize?: "sm" | "md" | "lg";
}

export const MediaCarousel = ({
  title,
  items,
  type,
  seeAllLink,
  cardSize = "md",
}: MediaCarouselProps) => {
  if (!items?.length) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-xl font-bold">{title}</h2>
        {seeAllLink && (
          <Link
            to={seeAllLink}
            className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors"
          >
            See All
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <div
        className={cn(
          "flex gap-3 overflow-x-auto px-4 pb-2 hide-scrollbar",
          "snap-x snap-mandatory"
        )}
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            className="snap-start animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <MediaCard item={item} type={type} size={cardSize} />
          </div>
        ))}
      </div>
    </section>
  );
};
