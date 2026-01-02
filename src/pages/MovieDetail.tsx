import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Play,
  Star,
  Clock,
  Calendar,
  Plus,
  Share2,
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MediaCarousel } from "@/components/common/MediaCarousel";
import { Button } from "@/components/ui/button";
import { LoadingScreen } from "@/components/common/LoadingSpinner";
import {
  getMovieDetails,
  getMovieCredits,
  getMovieVideos,

  getRecommendedMovies,
  getBackdropUrl,
  getImageUrl,
} from "@/lib/tmdb";
import { cn } from "@/lib/utils";

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = parseInt(id || "0");

  const { data: movie, isLoading } = useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => getMovieDetails(movieId),
    enabled: !!movieId,
  });

  const { data: credits } = useQuery({
    queryKey: ["movie", movieId, "credits"],
    queryFn: () => getMovieCredits(movieId),
    enabled: !!movieId,
  });

  const { data: videos } = useQuery({
    queryKey: ["movie", movieId, "videos"],
    queryFn: () => getMovieVideos(movieId),
    enabled: !!movieId,
  });



  const { data: recommended } = useQuery({
    queryKey: ["movie", movieId, "recommended"],
    queryFn: () => getRecommendedMovies(movieId),
    enabled: !!movieId,
  });

  if (isLoading) return <LoadingScreen />;
  if (!movie) return <div>Movie not found</div>;

  const trailer = videos?.results?.find(
    (v) => v.type === "Trailer" && v.site === "YouTube"
  );
  const backdropUrl = getBackdropUrl(movie.backdrop_path);
  const posterUrl = getImageUrl(movie.poster_path, "w500");
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : "";
  const runtime = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : "";

  return (
    <MainLayout>
      {/* Hero Section */}
      <div className="relative min-h-[70vh]">
        {/* Background */}
        <div className="absolute inset-0">
          {backdropUrl ? (
            <img
              src={backdropUrl}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-secondary to-background" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
        </div>

        {/* Back Button */}
        <div className="absolute top-4 left-4 z-10">
          <Link to="/">
            <Button variant="glass" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
        </div>

        {/* Content */}
        <div className="relative pt-32 pb-8 px-4 container">
          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            {/* Poster */}
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <div className="w-48 md:w-56 aspect-[2/3] rounded-xl overflow-hidden shadow-elevated animate-scale-in">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-secondary flex items-center justify-center">
                    <span className="text-muted-foreground">No Image</span>
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 space-y-4 text-center md:text-left">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-shadow animate-fade-in">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="text-muted-foreground italic animate-fade-in">
                  "{movie.tagline}"
                </p>
              )}

              {/* Meta Info */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm animate-fade-in">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-primary fill-primary" />
                  <span className="font-semibold">{movie.vote_average.toFixed(1)}</span>
                  <span className="text-muted-foreground">
                    ({movie.vote_count.toLocaleString()})
                  </span>
                </div>
                {year && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{year}</span>
                  </div>
                )}
                {runtime && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{runtime}</span>
                  </div>
                )}
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-2 justify-center md:justify-start animate-fade-in">
                {movie.genres?.map((genre) => (
                  <span
                    key={genre.id}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-secondary border border-border"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 justify-center md:justify-start pt-2 animate-fade-in">
                <Button asChild variant="hero" size="lg">
                  <Link to={`/movie/${movie.id}/watch`}>
                    <Play className="w-5 h-5 fill-current" />
                    Watch Now
                  </Link>
                </Button>
                {trailer && (
                  <Button
                    variant="glass"
                    size="lg"
                    onClick={() =>
                      window.open(
                        `https://www.youtube.com/watch?v=${trailer.key}`,
                        "_blank"
                      )
                    }
                  >
                    <Play className="w-5 h-5" />
                    Trailer
                  </Button>
                )}
                <Button variant="outline" size="icon">
                  <Plus className="w-5 h-5" />
                </Button>
                <Button variant="outline" size="icon">
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>

              {/* Overview */}
              <div className="pt-4 animate-fade-in">
                <h3 className="font-semibold mb-2">Overview</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {movie.overview || "No overview available."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cast Section */}
      {credits?.cast && credits.cast.length > 0 && (
        <section className="py-6 px-4">
          <h2 className="text-xl font-bold mb-4 container">Cast</h2>
          <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar px-4">
            {credits.cast.slice(0, 15).map((person, index) => (
              <div
                key={person.id}
                className="flex-shrink-0 w-24 text-center animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-secondary mb-2">
                  {person.profile_path ? (
                    <img
                      src={getImageUrl(person.profile_path, "w185") || ""}
                      alt={person.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-2xl">
                      {person.name.charAt(0)}
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium line-clamp-1">{person.name}</p>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {person.character}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Similar & Recommended */}
      <div className="space-y-8 pb-8">
        {recommended?.results && recommended.results.length > 0 && (
          <MediaCarousel
            title="Recommended"
            items={recommended.results}
            type="movie"
          />
        )}

      </div>
    </MainLayout>
  );
};

export default MovieDetail;
