import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { LoadingScreen } from "@/components/common/LoadingSpinner";
import { getTVShowDetails, getSeasonDetails } from "@/lib/tmdb";
import { getTVServers } from "@/lib/providers";

const WatchTV = () => {
  const { id, season, episode } = useParams<{
    id: string;
    season: string;
    episode: string;
  }>();
  const tvId = parseInt(id || "0");
  const seasonNum = parseInt(season || "1");
  const episodeNum = parseInt(episode || "1");

  const { data: show, isLoading: showLoading } = useQuery({
    queryKey: ["tv", tvId],
    queryFn: () => getTVShowDetails(tvId),
    enabled: !!tvId,
  });

  const { data: seasonData, isLoading: seasonLoading } = useQuery({
    queryKey: ["tv", tvId, "season", seasonNum],
    queryFn: () => getSeasonDetails(tvId, seasonNum),
    enabled: !!tvId,
  });

  const { data: servers, isLoading: serversLoading } = useQuery({
    queryKey: ["tv-servers", tvId, seasonNum, episodeNum, show?.name, show?.first_air_date],
    queryFn: () => getTVServers(tvId, seasonNum, episodeNum, show?.name, show?.first_air_date),
    enabled: !!show,
  });

  if (showLoading || seasonLoading || serversLoading) return <LoadingScreen />;
  if (!show) return <div>TV Show not found</div>;

  const currentEpisode = seasonData?.episodes?.find(
    (ep) => ep.episode_number === episodeNum
  );

  const initialUrl = servers?.[0]?.url || "";
  const title = `${show.name} - S${seasonNum}E${episodeNum}${currentEpisode ? `: ${currentEpisode.name}` : ""
    }`;

  return (
    <VideoPlayer
      initialUrl={initialUrl}
      title={title}
      backUrl={`/tv/${tvId}`}
      servers={servers}
    />
  );
};

export default WatchTV;

