import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Filter, ChevronDown } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MediaCard } from "@/components/common/MediaCard";
import { MediaCardSkeleton } from "@/components/common/MediaCardSkeleton";
import { Button } from "@/components/ui/button";
import {
  getPopularTVShows,
  getTopRatedTVShows,
  getOnAirTVShows,
  getTrendingTVShows,
  getTVGenres,
  discoverTVShows,
} from "@/lib/tmdb";
import { cn } from "@/lib/utils";

type FilterType = "popular" | "top_rated" | "on_air" | "trending";

const filterOptions: { value: FilterType; label: string }[] = [
  { value: "popular", label: "Popular" },
  { value: "trending", label: "Trending" },
  { value: "top_rated", label: "Top Rated" },
  { value: "on_air", label: "On Air" },
];

const TVShows = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = (searchParams.get("filter") as FilterType) || "popular";
  const [activeFilter, setActiveFilter] = useState<FilterType>(initialFilter);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [showGenres, setShowGenres] = useState(false);

  const { data: genres } = useQuery({
    queryKey: ["genres", "tv"],
    queryFn: getTVGenres,
  });

  const fetchTVShows = () => {
    if (selectedGenre) {
      return discoverTVShows({ with_genres: selectedGenre.toString() });
    }
    switch (activeFilter) {
      case "trending":
        return getTrendingTVShows("week");
      case "top_rated":
        return getTopRatedTVShows();
      case "on_air":
        return getOnAirTVShows();
      default:
        return getPopularTVShows();
    }
  };

  const { data: tvShows, isLoading } = useQuery({
    queryKey: ["tvShows", activeFilter, selectedGenre],
    queryFn: fetchTVShows,
  });

  const handleFilterChange = (filter: FilterType) => {
    setActiveFilter(filter);
    setSelectedGenre(null);
    setSearchParams({ filter });
  };

  return (
    <MainLayout>
      <div className="min-h-screen pt-4 pb-8">
        {/* Header */}
        <div className="px-4 mb-6">
          <h1 className="text-3xl font-bold mb-2">TV Shows</h1>
          <p className="text-muted-foreground">
            Explore the best TV shows and series
          </p>
        </div>

        {/* Filters */}
        <div className="px-4 space-y-3 mb-6">
          {/* Category Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
            {filterOptions.map(({ value, label }) => (
              <Button
                key={value}
                variant={activeFilter === value && !selectedGenre ? "default" : "outline"}
                size="sm"
                onClick={() => handleFilterChange(value)}
                className="rounded-full whitespace-nowrap"
              >
                {label}
              </Button>
            ))}
          </div>

          {/* Genre Filter */}
          <div className="relative">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowGenres(!showGenres)}
              className="rounded-full"
            >
              <Filter className="w-4 h-4 mr-1" />
              {selectedGenre
                ? genres?.genres.find((g) => g.id === selectedGenre)?.name
                : "Genre"}
              <ChevronDown
                className={cn(
                  "w-4 h-4 ml-1 transition-transform",
                  showGenres && "rotate-180"
                )}
              />
            </Button>

            {showGenres && (
              <div className="absolute top-full left-0 mt-2 w-64 max-h-64 overflow-y-auto glass rounded-xl p-2 z-20 animate-scale-in">
                <button
                  onClick={() => {
                    setSelectedGenre(null);
                    setShowGenres(false);
                  }}
                  className={cn(
                    "w-full px-3 py-2 text-left rounded-lg hover:bg-secondary transition-colors text-sm",
                    !selectedGenre && "bg-primary text-primary-foreground"
                  )}
                >
                  All Genres
                </button>
                {genres?.genres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => {
                      setSelectedGenre(genre.id);
                      setShowGenres(false);
                    }}
                    className={cn(
                      "w-full px-3 py-2 text-left rounded-lg hover:bg-secondary transition-colors text-sm",
                      selectedGenre === genre.id &&
                        "bg-primary text-primary-foreground"
                    )}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TV Shows Grid */}
        <div className="px-4">
          {isLoading ? (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 18 }).map((_, i) => (
                <MediaCardSkeleton key={i} size="sm" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {tvShows?.results?.map((show, index) => (
                <div
                  key={show.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <MediaCard item={show} type="tv" size="sm" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default TVShows;
