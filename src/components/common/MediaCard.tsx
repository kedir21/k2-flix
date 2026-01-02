import { Link } from "react-router-dom";
import { Star, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { getImageUrl, Movie, TVShow } from "@/lib/tmdb";

interface MediaCardProps {
  item: Movie | TVShow;
  type: "movie" | "tv";
  size?: "sm" | "md" | "lg";
}

export const MediaCard = ({ item, type, size = "md" }: MediaCardProps) => {
  const title = "title" in item ? item.title : item.name;
  const date = "release_date" in item ? item.release_date : item.first_air_date;
  const year = date ? new Date(date).getFullYear() : "";
  const posterUrl = getImageUrl(item.poster_path, "w342");

  const sizeClasses = {
    sm: "w-28 min-w-[7rem]",
    md: "w-36 min-w-[9rem]",
    lg: "w-44 min-w-[11rem]",
  };

  return (
    <Link
      to={`/${type}/${item.id}`}
      className={cn("group flex flex-col gap-2", sizeClasses[size])}
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-secondary shadow-card">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-muted">
            <span className="text-muted-foreground text-sm">No Image</span>
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Play button on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
          <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center shadow-glow transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 text-primary-foreground fill-current ml-0.5" />
          </div>
        </div>

        {/* Rating badge */}
        {item.vote_average > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-md glass text-xs font-semibold">
            <Star className="w-3 h-3 text-primary fill-primary" />
            <span>{item.vote_average.toFixed(1)}</span>
          </div>
        )}
      </div>

      <div className="space-y-1 px-1">
        <h3 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors duration-300">
          {title}
        </h3>
        {year && <p className="text-xs text-muted-foreground">{year}</p>}
      </div>
    </Link>
  );
};
