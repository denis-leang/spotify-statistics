import { Play, Track } from "@/types/music";
import { getPeriodRange, Period } from "@/utils/periods";

const DATA_URL = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/spotify_data.json`;
const UNKNOWN = "Unknown";

let playsPromise: Promise<Play[]> | null = null;

async function fetchPlays(): Promise<Play[]> {
  const response = await fetch(DATA_URL, { cache: "no-cache" });

  if (!response.ok) {
    throw new Error(`Cannot load listening data (HTTP ${response.status})`);
  }

  const tracks: Track[] = await response.json();

  return tracks
    .map((track) => ({
      ...track,
      track_name: track.track_name ?? UNKNOWN,
      artist_name: track.artist_name ?? UNKNOWN,
      album_name: track.album_name ?? UNKNOWN,
      duration: track.duration ?? 0,
      playedAt: new Date(track.timestamp),
    }))
    .sort((a, b) => a.playedAt.getTime() - b.playedAt.getTime());
}

export function loadPlays(): Promise<Play[]> {
  if (!playsPromise) {
    playsPromise = fetchPlays().catch((error) => {
      playsPromise = null;
      throw error;
    });
  }

  return playsPromise;
}

export async function getPlaysInPeriod(period: Period): Promise<Play[]> {
  const plays = await loadPlays();
  const range = getPeriodRange(period);

  if (!range) return plays;

  return plays.filter(
    (play) => play.playedAt >= range.start && play.playedAt < range.end,
  );
}
