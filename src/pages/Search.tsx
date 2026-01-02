import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, X, Film, Tv, Filter } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MediaCard } from "@/components/common/MediaCard";
import { MediaCardSkeleton } from "@/components/common/MediaCardSkeleton";
import { Button } from "@/components/ui/button";
import { searchMulti, getMovieGenres, getTVGenres, Movie, TVShow } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

type MediaType = "all" | "movie" | "tv";

const Search = () => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("all");
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => searchMulti(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
  });

  const { data: movieGenres } = useQuery({
    queryKey: ["genres", "movie"],
    queryFn: getMovieGenres,
  });

  const { data: tvGenres } = useQuery({
    queryKey: ["genres", "tv"],
    queryFn: getTVGenres,
  });

  const filteredResults = useMemo(() => {
    if (!searchResults?.results) return [];
    
    return searchResults.results.filter((item) => {
      if (mediaType === "all") return true;
      const itemType = "title" in item ? "movie" : "tv";
      return itemType === mediaType;
    });
  }, [searchResults, mediaType]);

  const getItemType = (item: Movie | TVShow): "movie" | "tv" => {
    return "title" in item ? "movie" : "tv";
  };

  return (
    <MainLayout>
      <div className="min-h-screen pt-4 pb-8">
        {/* Search Header */}
        <div className="px-4 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies, TV shows..."
              className="w-full h-12 pl-12 pr-12 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground placeholder:text-muted-foreground"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted flex items-center justify-center hover:bg-muted-foreground/20 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <Button
              variant={mediaType === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setMediaType("all")}
              className="rounded-full"
            >
              All
            </Button>
            <Button
              variant={mediaType === "movie" ? "default" : "outline"}
              size="sm"
              onClick={() => setMediaType("movie")}
              className="rounded-full"
            >
              <Film className="w-4 h-4 mr-1" />
              Movies
            </Button>
            <Button
              variant={mediaType === "tv" ? "default" : "outline"}
              size="sm"
              onClick={() => setMediaType("tv")}
              className="rounded-full"
            >
              <Tv className="w-4 h-4 mr-1" />
              TV Shows
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="mt-6 px-4">
          {!debouncedQuery ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <SearchIcon className="w-16 h-16 text-muted-foreground/30 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Search for something</h2>
              <p className="text-muted-foreground text-sm max-w-xs">
                Find your favorite movies and TV shows by typing in the search bar above
              </p>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <MediaCardSkeleton key={i} size="sm" />
              ))}
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <SearchIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2">No results found</h2>
              <p className="text-muted-foreground text-sm max-w-xs">
                Try a different search term or adjust your filters
              </p>
            </div>
          ) : (
            <>
              <p className="text-muted-foreground text-sm mb-4">
                Found {filteredResults.length} results for "{debouncedQuery}"
              </p>
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredResults.map((item, index) => (
                  <div
                    key={item.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <MediaCard
                      item={item}
                      type={getItemType(item)}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Search;
