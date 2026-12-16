import { findMovieBoxPlayback } from "@/lib/moviebox";

export interface VideoServer {
    name: string;
    url: string;
    downloadUrl?: string;
    type: "embed" | "direct";
    subtitles?: { language: string; url: string }[];
}

const RIVESTREAM_BASE = "https://rivestream.org";

export const getMovieServers = (tmdbId: number): VideoServer[] => [{
    name: "RiveStream (Main)",
    url: `${RIVESTREAM_BASE}/embed?type=movie&id=${tmdbId}`,
    downloadUrl: `${RIVESTREAM_BASE}/download?type=movie&id=${tmdbId}`,
    type: "embed",
}];

export const getMovieBoxMovieServers = async (
    title: string,
    releaseDate?: string,
): Promise<VideoServer[]> => {
    try {
        const year = releaseDate ? new Date(releaseDate).getFullYear() : undefined;
        const result = await findMovieBoxPlayback(title, "movie", 0, 0, year);
        return result.servers;
    } catch (error) {
        console.warn("MovieBox movie source unavailable:", error);
        return [];
    }
};

export const getTVServers = (
    tmdbId: number,
    season: number,
    episode: number,
): VideoServer[] => [{
    name: "RiveStream (Main)",
    url: `${RIVESTREAM_BASE}/embed?type=tv&id=${tmdbId}&season=${season}&episode=${episode}`,
    downloadUrl: `${RIVESTREAM_BASE}/download?type=tv&id=${tmdbId}&season=${season}&episode=${episode}`,
    type: "embed",
}];

export const getMovieBoxTVServers = async (
    title: string,
    season: number,
    episode: number,
    firstAirDate?: string,
): Promise<VideoServer[]> => {
    try {
        const year = firstAirDate ? new Date(firstAirDate).getFullYear() : undefined;
        const result = await findMovieBoxPlayback(title, "tv", season, episode, year);
        return result.servers;
    } catch (error) {
        console.warn("MovieBox TV source unavailable:", error);
        return [];
    }
};
