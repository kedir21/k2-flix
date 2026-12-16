export interface MovieBoxSubtitle {
  language: string;
  url: string;
}

interface MovieBoxSearchItem {
  name?: string;
  slug?: string;
  year?: string | number | null;
}

interface MovieBoxSearchResponse {
  movies?: MovieBoxSearchItem[];
}

interface MovieBoxEpisodesResponse {
  subject_id?: number | string | null;
}

interface MovieBoxStreamsResponse {
  sources?: Array<{ resolution?: string; url?: string }>;
  subtitles?: MovieBoxSubtitle[];
}

export interface MovieBoxPlayback {
  servers: Array<{
    name: string;
    url: string;
    type: "direct";
    subtitles?: MovieBoxSubtitle[];
  }>;
}

const API = "/api/moviebox";

const normalizeTitle = (value: string) =>
  value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`);
  if (!response.ok) throw new Error(`MovieBox API error: ${response.status}`);
  return response.json() as Promise<T>;
}

/**
 * Finds a confidently matching MovieBox title and resolves playable
 * resolutions through the same-origin Vercel streaming proxy.
 */
export async function findMovieBoxPlayback(
  title: string,
  kind: "movie" | "tv",
  season = 0,
  episode = 0,
  year?: number,
): Promise<MovieBoxPlayback> {
  const query = encodeURIComponent(title.trim());
  const results = await getJson<MovieBoxSearchResponse>(`/search?q=${query}`);
  const wanted = normalizeTitle(title);
  const candidates = (results.movies || []).filter((item) => item.slug && item.name);
  const match = candidates.find((item) => {
    const candidate = normalizeTitle(item.name || "");
    if (candidate !== wanted) return false;
    if (year && item.year) {
      const candidateYear = Number(String(item.year).slice(0, 4));
      if (Number.isFinite(candidateYear) && candidateYear && candidateYear !== year) return false;
    }
    return true;
  });

  if (!match?.slug) return { servers: [] };

  const detailPath = encodeURIComponent(match.slug);
  const episodeData = await getJson<MovieBoxEpisodesResponse>(`/episodes/${detailPath}`);
  if (!episodeData.subject_id) return { servers: [] };

  const subjectId = encodeURIComponent(String(episodeData.subject_id));
  const streamQuery = new URLSearchParams({
    detail_path: match.slug,
    se: String(kind === "tv" ? season : 0),
    ep: String(kind === "tv" ? episode : 0),
  });
  const streamData = await getJson<MovieBoxStreamsResponse>(
    `/api/stream/${subjectId}?${streamQuery.toString()}`,
  );

  const subtitles = streamData.subtitles || [];
  const servers = (streamData.sources || [])
    .filter((source) => source.resolution && source.url)
    .map((source) => {
      const resolution = Number.parseInt(source.resolution || "", 10);
      const watchQuery = new URLSearchParams({
        detail_path: match.slug!,
        se: String(kind === "tv" ? season : 0),
        ep: String(kind === "tv" ? episode : 0),
        resolution: String(resolution || 0),
      });
      return {
        name: `MovieBox · ${source.resolution}`,
        url: `${API}/watch/${subjectId}?${watchQuery.toString()}`,
        type: "direct" as const,
        subtitles,
      };
    });

  return { servers };
}
