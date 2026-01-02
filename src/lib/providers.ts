export interface VideoServer {
    name: string;
    url: string;
    downloadUrl?: string;
    type: "embed" | "direct";
}

const RIVESTREAM_BASE = "https://rivestream.org";

export const getMovieServers = async (tmdbId: number): Promise<VideoServer[]> => {
    return [
        {
            name: "RiveStream (Main)",
            url: `${RIVESTREAM_BASE}/embed?type=movie&id=${tmdbId}`,
            downloadUrl: `${RIVESTREAM_BASE}/download?type=movie&id=${tmdbId}`,
            type: "embed",
        },
    ];
};

export const getTVServers = async (
    tmdbId: number,
    season: number,
    episode: number
): Promise<VideoServer[]> => {
    return [
        {
            name: "RiveStream (Main)",
            url: `${RIVESTREAM_BASE}/embed?type=tv&id=${tmdbId}&season=${season}&episode=${episode}`,
            downloadUrl: `${RIVESTREAM_BASE}/download?type=tv&id=${tmdbId}&season=${season}&episode=${episode}`,
            type: "embed",
        },
    ];
};
