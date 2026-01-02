const TMDB_API_KEY = "5e6a638a16f35974c254b7e6da34619d";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const getImageUrl = (path: string | null, size: string = "w500") => {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export const getBackdropUrl = (path: string | null, size: string = "original") => {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
  original_language: string;
  original_title: string;
  video: boolean;
}

export interface TVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  original_language: string;
  original_name: string;
  origin_country: string[];
}

export interface MovieDetails extends Movie {
  runtime: number;
  genres: { id: number; name: string }[];
  tagline: string;
  status: string;
  budget: number;
  revenue: number;
  production_companies: { id: number; name: string; logo_path: string | null }[];
  spoken_languages: { english_name: string; iso_639_1: string }[];
}

export interface TVShowDetails extends TVShow {
  episode_run_time: number[];
  genres: { id: number; name: string }[];
  tagline: string;
  status: string;
  number_of_episodes: number;
  number_of_seasons: number;
  seasons: Season[];
  created_by: { id: number; name: string; profile_path: string | null }[];
  networks: { id: number; name: string; logo_path: string | null }[];
}

export interface Season {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  episode_count: number;
  air_date: string;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  still_path: string | null;
  episode_number: number;
  season_number: number;
  air_date: string;
  vote_average: number;
  runtime: number;
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface Genre {
  id: number;
  name: string;
}

const fetchTMDB = async <T>(endpoint: string, params: Record<string, string> = {}): Promise<T> => {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.append("api_key", TMDB_API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`TMDB API Error: ${response.statusText}`);
  }
  return response.json();
};

// Movies
export const getTrendingMovies = (timeWindow: "day" | "week" = "week") =>
  fetchTMDB<{ results: Movie[] }>(`/trending/movie/${timeWindow}`);

export const getPopularMovies = (page: number = 1) =>
  fetchTMDB<{ results: Movie[]; total_pages: number }>("/movie/popular", { page: page.toString() });

export const getTopRatedMovies = (page: number = 1) =>
  fetchTMDB<{ results: Movie[]; total_pages: number }>("/movie/top_rated", { page: page.toString() });

export const getUpcomingMovies = (page: number = 1) =>
  fetchTMDB<{ results: Movie[]; total_pages: number }>("/movie/upcoming", { page: page.toString() });

export const getNowPlayingMovies = (page: number = 1) =>
  fetchTMDB<{ results: Movie[]; total_pages: number }>("/movie/now_playing", { page: page.toString() });

export const getMovieDetails = (id: number) =>
  fetchTMDB<MovieDetails>(`/movie/${id}`);

export const getMovieCredits = (id: number) =>
  fetchTMDB<{ cast: Cast[] }>(`/movie/${id}/credits`);

export const getMovieVideos = (id: number) =>
  fetchTMDB<{ results: Video[] }>(`/movie/${id}/videos`);

export const getSimilarMovies = (id: number) =>
  fetchTMDB<{ results: Movie[] }>(`/movie/${id}/similar`);

export const getRecommendedMovies = (id: number) =>
  fetchTMDB<{ results: Movie[] }>(`/movie/${id}/recommendations`);

// TV Shows
export const getTrendingTVShows = (timeWindow: "day" | "week" = "week") =>
  fetchTMDB<{ results: TVShow[] }>(`/trending/tv/${timeWindow}`);

export const getPopularTVShows = (page: number = 1) =>
  fetchTMDB<{ results: TVShow[]; total_pages: number }>("/tv/popular", { page: page.toString() });

export const getTopRatedTVShows = (page: number = 1) =>
  fetchTMDB<{ results: TVShow[]; total_pages: number }>("/tv/top_rated", { page: page.toString() });

export const getOnAirTVShows = (page: number = 1) =>
  fetchTMDB<{ results: TVShow[]; total_pages: number }>("/tv/on_the_air", { page: page.toString() });

export const getTVShowDetails = (id: number) =>
  fetchTMDB<TVShowDetails>(`/tv/${id}`);

export const getTVShowCredits = (id: number) =>
  fetchTMDB<{ cast: Cast[] }>(`/tv/${id}/credits`);

export const getTVShowVideos = (id: number) =>
  fetchTMDB<{ results: Video[] }>(`/tv/${id}/videos`);

export const getSimilarTVShows = (id: number) =>
  fetchTMDB<{ results: TVShow[] }>(`/tv/${id}/similar`);

export const getSeasonDetails = (tvId: number, seasonNumber: number) =>
  fetchTMDB<{ episodes: Episode[] }>(`/tv/${tvId}/season/${seasonNumber}`);

// Search
export const searchMulti = (query: string, page: number = 1) =>
  fetchTMDB<{ results: (Movie | TVShow)[]; total_pages: number }>("/search/multi", {
    query,
    page: page.toString(),
  });

export const searchMovies = (query: string, page: number = 1) =>
  fetchTMDB<{ results: Movie[]; total_pages: number }>("/search/movie", {
    query,
    page: page.toString(),
  });

export const searchTVShows = (query: string, page: number = 1) =>
  fetchTMDB<{ results: TVShow[]; total_pages: number }>("/search/tv", {
    query,
    page: page.toString(),
  });

// Genres
export const getMovieGenres = () =>
  fetchTMDB<{ genres: Genre[] }>("/genre/movie/list");

export const getTVGenres = () =>
  fetchTMDB<{ genres: Genre[] }>("/genre/tv/list");

// Discover
export const discoverMovies = (params: Record<string, string> = {}) =>
  fetchTMDB<{ results: Movie[]; total_pages: number }>("/discover/movie", params);

export const discoverTVShows = (params: Record<string, string> = {}) =>
  fetchTMDB<{ results: TVShow[]; total_pages: number }>("/discover/tv", params);
