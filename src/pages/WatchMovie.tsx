import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { LoadingScreen } from "@/components/common/LoadingSpinner";
import { getMovieDetails } from "@/lib/tmdb";
import { getMovieServers } from "@/lib/providers";

const WatchMovie = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = parseInt(id || "0");

  const { data: movie, isLoading: movieLoading } = useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => getMovieDetails(movieId),
    enabled: !!movieId,
  });

  const { data: servers, isLoading: serversLoading } = useQuery({
    queryKey: ["movie-servers", movieId, movie?.title, movie?.release_date],
    queryFn: () => getMovieServers(movieId, movie?.title, movie?.release_date),
    enabled: !!movie,
  });

  if (movieLoading || serversLoading) return <LoadingScreen />;
  if (!movie) return <div>Movie not found</div>;

  const initialUrl = servers?.[0]?.url || "";

  return (
    <VideoPlayer
      initialUrl={initialUrl}
      title={movie.title}
      backUrl={`/movie/${movieId}`}
      servers={servers}
    />
  );
};

export default WatchMovie;

