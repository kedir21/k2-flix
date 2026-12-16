import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { LoadingScreen } from "@/components/common/LoadingSpinner";
import { getMovieDetails } from "@/lib/tmdb";
import { getMovieServers, getMovieBoxMovieServers } from "@/lib/providers";

const WatchMovie = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = parseInt(id || "0");

  const { data: movie, isLoading: movieLoading } = useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => getMovieDetails(movieId),
    enabled: !!movieId,
  });

  const { data: servers } = useQuery({
    queryKey: ["movie-servers", movieId],
    queryFn: () => getMovieServers(movieId),
    enabled: !!movie,
  });

  const { data: movieBoxServers } = useQuery({
    queryKey: ["moviebox-movie-servers", movieId, movie?.title, movie?.release_date],
    queryFn: () => getMovieBoxMovieServers(movie!.title, movie!.release_date),
    enabled: !!movie,
    staleTime: 1000 * 60 * 30,
    retry: false,
  });

  if (movieLoading) return <LoadingScreen />;
  if (!movie) return <div>Movie not found</div>;

  const availableServers = [...(servers || []), ...(movieBoxServers || [])];
  const initialUrl = availableServers[0]?.url || "";

  return (
    <VideoPlayer
      initialUrl={initialUrl}
      title={movie.title}
      backUrl={`/movie/${movieId}`}
      servers={availableServers}
    />
  );
};

export default WatchMovie;

