import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Play,
  Star,
  Calendar,
  Plus,
  Share2,
  ChevronDown,
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MediaCarousel } from "@/components/common/MediaCarousel";
import { Button } from "@/components/ui/button";
import { LoadingScreen } from "@/components/common/LoadingSpinner";
import {
  getTVShowDetails,
  getTVShowCredits,
  getTVShowVideos,
  getSimilarTVShows,
  getSeasonDetails,
  getBackdropUrl,
  getImageUrl,
} from "@/lib/tmdb";
import { cn } from "@/lib/utils";

const TVShowDetail = () => {
  const { id } = useParams<{ id: string }>();
  const tvId = parseInt(id || "0");
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [showSeasonPicker, setShowSeasonPicker] = useState(false);

  const { data: show, isLoading } = useQuery({
    queryKey: ["tv", tvId],
    queryFn: () => getTVShowDetails(tvId),
    enabled: !!tvId,
  });

  const { data: credits } = useQuery({
    queryKey: ["tv", tvId, "credits"],
    queryFn: () => getTVShowCredits(tvId),
    enabled: !!tvId,
  });

  const { data: videos } = useQuery({
    queryKey: ["tv", tvId, "videos"],
    queryFn: () => getTVShowVideos(tvId),
    enabled: !!tvId,
  });

  const { data: similar } = useQuery({
    queryKey: ["tv", tvId, "similar"],
    queryFn: () => getSimilarTVShows(tvId),
    enabled: !!tvId,
  });

  const { data: seasonData, isLoading: episodesLoading } = useQuery({
    queryKey: ["tv", tvId, "season", selectedSeason],
    queryFn: () => getSeasonDetails(tvId, selectedSeason),
    enabled: !!tvId && selectedSeason > 0,
  });

  if (isLoading) return <LoadingScreen />;
  if (!show) return <div>TV Show not found</div>;

  const trailer = videos?.results?.find(
    (v) => v.type === "Trailer" && v.site === "YouTube"
  );
  const backdropUrl = getBackdropUrl(show.backdrop_path);
  const posterUrl = getImageUrl(show.poster_path, "w500");
  const year = show.first_air_date
    ? new Date(show.first_air_date).getFullYear()
    : "";
  const validSeasons = show.seasons?.filter((s) => s.season_number > 0) || [];

  return (
    <MainLayout>
      {/* Hero Section */}
      <div className="relative min-h-[60vh]">
        {/* Background */}
        <div className="absolute inset-0">
          {backdropUrl ? (
            <img
              src={backdropUrl}
              alt={show.name}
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
                    alt={show.name}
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
                {show.name}
              </h1>

              {show.tagline && (
                <p className="text-muted-foreground italic animate-fade-in">
                  "{show.tagline}"
                </p>
              )}

              {/* Meta Info */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm animate-fade-in">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-primary fill-primary" />
                  <span className="font-semibold">
                    {show.vote_average.toFixed(1)}
                  </span>
                </div>
                {year && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{year}</span>
                  </div>
                )}
                <span className="text-muted-foreground">
                  {show.number_of_seasons} Season
                  {show.number_of_seasons !== 1 ? "s" : ""}
                </span>
                <span className="text-muted-foreground">
                  {show.number_of_episodes} Episodes
                </span>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-2 justify-center md:justify-start animate-fade-in">
                {show.genres?.map((genre) => (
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
                  <Link to={`/tv/${show.id}/watch/1/1`}>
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
              </div>

              {/* Overview */}
              <div className="pt-4 animate-fade-in">
                <h3 className="font-semibold mb-2">Overview</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {show.overview || "No overview available."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Episodes Section */}
      <section className="py-6 px-4">
        <div className="container">
          {/* Season Picker */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Episodes</h2>
            <div className="relative">
              <Button
                variant="secondary"
                onClick={() => setShowSeasonPicker(!showSeasonPicker)}
                className="min-w-[140px] justify-between"
              >
                Season {selectedSeason}
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    showSeasonPicker && "rotate-180"
                  )}
                />
              </Button>

              {showSeasonPicker && (
                <div className="absolute right-0 top-full mt-2 w-48 max-h-64 overflow-y-auto glass rounded-xl shadow-elevated z-20 animate-scale-in">
                  {validSeasons.map((season) => (
                    <button
                      key={season.id}
                      onClick={() => {
                        setSelectedSeason(season.season_number);
                        setShowSeasonPicker(false);
                      }}
                      className={cn(
                        "w-full px-4 py-3 text-left hover:bg-secondary transition-colors",
                        selectedSeason === season.season_number &&
                          "bg-primary text-primary-foreground"
                      )}
                    >
                      <div className="font-medium">{season.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {season.episode_count} Episodes
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Episodes List */}
          {episodesLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4 animate-pulse">
                  <div className="w-40 aspect-video rounded-lg shimmer" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 w-48 rounded shimmer" />
                    <div className="h-4 w-24 rounded shimmer" />
                    <div className="h-4 w-full rounded shimmer" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {seasonData?.episodes?.map((episode, index) => (
                <Link
                  key={episode.id}
                  to={`/tv/${tvId}/watch/${selectedSeason}/${episode.episode_number}`}
                  className="flex gap-4 p-3 rounded-xl bg-card hover:bg-secondary transition-colors group animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="relative w-40 aspect-video rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                    {episode.still_path ? (
                      <img
                        src={getImageUrl(episode.still_path, "w300") || ""}
                        alt={episode.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                        No Image
                      </div>
                    )}
                    <div className="absolute inset-0 bg-background/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-8 h-8 text-primary fill-primary" />
                    </div>
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-xs bg-background/80 font-medium">
                      E{episode.episode_number}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                      {episode.name}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      {episode.runtime && <span>{episode.runtime} min</span>}
                      {episode.vote_average > 0 && (
                        <span className="flex items-center gap-0.5">
                          <Star className="w-3 h-3 text-primary fill-primary" />
                          {episode.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {episode.overview || "No description available."}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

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

      {/* Similar Shows */}
      <div className="space-y-8 pb-8">
        {similar?.results && similar.results.length > 0 && (
          <MediaCarousel
            title="Similar TV Shows"
            items={similar.results}
            type="tv"
          />
        )}
      </div>
    </MainLayout>
  );
};

export default TVShowDetail;
