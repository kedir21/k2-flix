import { findMovieBoxPlayback } from "@/lib/moviebox";

export interface VideoServer {
    name: string;
    url: string;
    downloadUrl?: string;
    type: "embed" | "direct";
    subtitles?: { language: string; url: string }[];
}

const RIVESTREAM_BASE = "https://rivestream.org";

export const getMovieServers = async (
    tmdbId: number,
    title?: string,
    releaseDate?: string,
): Promise<VideoServer[]> => {
    const servers: VideoServer[] = [{
        name: "RiveStream (Main)",
        url: `${RIVESTREAM_BASE}/embed?type=movie&id=${tmdbId}`,
        downloadUrl: `${RIVESTREAM_BASE}/download?type=movie&id=${tmdbId}`,
        type: "embed",
    }];

    if (title) {
        try {
            const year = releaseDate ? new Date(releaseDate).getFullYear() : undefined;
            const movieBox = await findMovieBoxPlayback(title, "movie", 0, 0, year);
            servers.push(...movieBox.servers);
        } catch (error) {
            console.warn("MovieBox source unavailable:", error);
        }
    }
    return servers;
};

export const getTVServers = async (
    tmdbId: number,
    season: number,
    episode: number,
    title?: string,
    firstAirDate?: string,
): Promise<VideoServer[]> => {
    const servers: VideoServer[] = [{
        name: "RiveStream (Main)",
        url: `${RIVESTREAM_BASE}/embed?type=tv&id=${tmdbId}&season=${season}&episode=${episode}`,
        downloadUrl: `${RIVESTREAM_BASE}/download?type=tv&id=${tmdbId}&season=${season}&episode=${episode}`,
        type: "embed",
    }];

    if (title) {
        try {
            const year = firstAirDate ? new Date(firstAirDate).getFullYear() : undefined;
            const movieBox = await findMovieBoxPlayback(title, "tv", season, episode, year);
            servers.push(...movieBox.servers);
        } catch (error) {
            console.warn("MovieBox source unavailable:", error);
        }
    }
    return servers;
};
