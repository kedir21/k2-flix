import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Play, Info, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { Movie, TVShow, getBackdropUrl } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HeroSliderProps {
  items: (Movie | TVShow)[];
  type: "movie" | "tv";
}

export const HeroSlider = ({ items, type }: HeroSliderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const slidesToShow = items.slice(0, 5);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slidesToShow.length);
  }, [slidesToShow.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slidesToShow.length) % slidesToShow.length);
  };

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, nextSlide]);

  const currentItem = slidesToShow[currentIndex];
  if (!currentItem) return null;

  const title = "title" in currentItem ? currentItem.title : currentItem.name;
  const backdropUrl = getBackdropUrl(currentItem.backdrop_path);

  return (
    <div
      className="relative h-[70vh] min-h-[500px] overflow-hidden"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        {backdropUrl ? (
          <img
            src={backdropUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-secondary to-background" />
        )}
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full flex flex-col justify-end pb-20 px-4 md:px-8 container">
        <div
          key={currentItem.id}
          className="max-w-xl space-y-4 animate-slide-up"
        >
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground uppercase tracking-wider">
              {type === "movie" ? "Movie" : "TV Show"}
            </span>
            {currentItem.vote_average > 0 && (
              <div className="flex items-center gap-1 text-sm">
                <Star className="w-4 h-4 text-primary fill-primary" />
                <span className="font-semibold">{currentItem.vote_average.toFixed(1)}</span>
              </div>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-shadow leading-tight">
            {title}
          </h1>

          <p className="text-muted-foreground line-clamp-3 text-sm md:text-base max-w-lg">
            {currentItem.overview}
          </p>

          <div className="flex items-center gap-3 pt-2">
            <Button asChild variant="hero" size="lg">
              <Link to={`/${type}/${currentItem.id}/watch`}>
                <Play className="w-5 h-5 fill-current" />
                Watch Now
              </Link>
            </Button>
            <Button asChild variant="glass" size="lg">
              <Link to={`/${type}/${currentItem.id}`}>
                <Info className="w-5 h-5" />
                More Info
              </Link>
            </Button>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {slidesToShow.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                index === currentIndex
                  ? "w-8 bg-primary"
                  : "w-2 bg-muted-foreground/50 hover:bg-muted-foreground"
              )}
            />
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity md:opacity-50"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity md:opacity-50"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
