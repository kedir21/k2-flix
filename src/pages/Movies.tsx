import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Filter, ChevronDown } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MediaCard } from "@/components/common/MediaCard";
import { MediaCardSkeleton } from "@/components/common/MediaCardSkeleton";
import { Button } from "@/components/ui/button";
import {
  getPopularMovies,
  getTopRatedMovies,
  getNowPlayingMovies,
  getUpcomingMovies,
  getTrendingMovies,
  getMovieGenres,
  discoverMovies,
} from "@/lib/tmdb";
import { cn } from "@/lib/utils";

type FilterType = "popular" | "top_rated" | "now_playing" | "upcoming" | "trending";

const filterOptions: { value: FilterType; label: string }[] = [
  { value: "popular", label: "Popular" },
  { value: "trending", label: "Trending" },
  { value: "top_rated", label: "Top Rated" },
  { value: "now_playing", label: "Now Playing" },
  { value: "upcoming", label: "Upcoming" },
];

const Movies = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = (searchParams.get("filter") as FilterType) || "popular";
  const [activeFilter, setActiveFilter] = useState<FilterType>(initialFilter);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [showGenres, setShowGenres] = useState(false);

  const { data: genres } = useQuery({
    queryKey: ["genres", "movie"],
    queryFn: getMovieGenres,
  });

  const fetchMovies = () => {
    if (selectedGenre) {
      return discoverMovies({ with_genres: selectedGenre.toString() });
    }
    switch (activeFilter) {
      case "trending":
        return getTrendingMovies("week");
      case "top_rated":
        return getTopRatedMovies();
      case "now_playing":
        return getNowPlayingMovies();
      case "upcoming":
        return getUpcomingMovies();
      default:
        return getPopularMovies();
    }
  };

  const { data: movies, isLoading } = useQuery({
    queryKey: ["movies", activeFilter, selectedGenre],
    queryFn: fetchMovies,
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
          <h1 className="text-3xl font-bold mb-2">Movies</h1>
          <p className="text-muted-foreground">
            Discover the best movies from around the world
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

        {/* Movies Grid */}
        <div className="px-4">
          {isLoading ? (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 18 }).map((_, i) => (
                <MediaCardSkeleton key={i} size="sm" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movies?.results?.map((movie, index) => (
                <div
                  key={movie.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <MediaCard item={movie} type="movie" size="sm" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Movies;
