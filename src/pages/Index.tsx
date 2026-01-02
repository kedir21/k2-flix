import { useQuery } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { HeroSlider } from "@/components/common/HeroSlider";
import { MediaCarousel } from "@/components/common/MediaCarousel";
import {
  HeroSkeleton,
  MediaCarouselSkeleton,
} from "@/components/common/MediaCardSkeleton";
import {
  getTrendingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getTrendingTVShows,
  getPopularTVShows,
  getNowPlayingMovies,
} from "@/lib/tmdb";

const Index = () => {
  const { data: trendingMovies, isLoading: trendingLoading } = useQuery({
    queryKey: ["trending", "movie", "week"],
    queryFn: () => getTrendingMovies("week"),
  });

  const { data: popularMovies, isLoading: popularLoading } = useQuery({
    queryKey: ["popular", "movie"],
    queryFn: () => getPopularMovies(),
  });

  const { data: topRatedMovies, isLoading: topRatedLoading } = useQuery({
    queryKey: ["topRated", "movie"],
    queryFn: () => getTopRatedMovies(),
  });

  const { data: nowPlayingMovies, isLoading: nowPlayingLoading } = useQuery({
    queryKey: ["nowPlaying", "movie"],
    queryFn: () => getNowPlayingMovies(),
  });

  const { data: trendingTVShows, isLoading: tvTrendingLoading } = useQuery({
    queryKey: ["trending", "tv", "week"],
    queryFn: () => getTrendingTVShows("week"),
  });

  const { data: popularTVShows, isLoading: tvPopularLoading } = useQuery({
    queryKey: ["popular", "tv"],
    queryFn: () => getPopularTVShows(),
  });

  const isHeroLoading = trendingLoading;

  return (
    <MainLayout>
      {/* Hero Section */}
      {isHeroLoading ? (
        <HeroSkeleton />
      ) : trendingMovies?.results ? (
        <HeroSlider items={trendingMovies.results} type="movie" />
      ) : null}

      {/* Content Sections */}
      <div className="space-y-8 py-8">
        {/* Now Playing */}
        {nowPlayingLoading ? (
          <MediaCarouselSkeleton />
        ) : (
          <MediaCarousel
            title="🎬 Now Playing"
            items={nowPlayingMovies?.results || []}
            type="movie"
            seeAllLink="/movies?filter=now_playing"
          />
        )}

        {/* Trending TV Shows */}
        {tvTrendingLoading ? (
          <MediaCarouselSkeleton />
        ) : (
          <MediaCarousel
            title="📺 Trending TV Shows"
            items={trendingTVShows?.results || []}
            type="tv"
            seeAllLink="/tv?filter=trending"
          />
        )}

        {/* Popular Movies */}
        {popularLoading ? (
          <MediaCarouselSkeleton />
        ) : (
          <MediaCarousel
            title="🔥 Popular Movies"
            items={popularMovies?.results || []}
            type="movie"
            seeAllLink="/movies?filter=popular"
          />
        )}

        {/* Popular TV Shows */}
        {tvPopularLoading ? (
          <MediaCarouselSkeleton />
        ) : (
          <MediaCarousel
            title="🌟 Popular TV Shows"
            items={popularTVShows?.results || []}
            type="tv"
            seeAllLink="/tv?filter=popular"
          />
        )}

        {/* Top Rated Movies */}
        {topRatedLoading ? (
          <MediaCarouselSkeleton />
        ) : (
          <MediaCarousel
            title="⭐ Top Rated Movies"
            items={topRatedMovies?.results || []}
            type="movie"
            seeAllLink="/movies?filter=top_rated"
          />
        )}
      </div>
    </MainLayout>
  );
};

export default Index;
