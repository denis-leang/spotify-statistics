import {
  AlbumAggregate,
  ArtistAggregate,
  Play,
  TrackAggregate,
} from "@/types/music";

function rankByDuration<T extends { total_duration: number; rank: number }>(
  plays: Play[],
  getKey: (play: Play) => string,
  createEntry: (play: Play) => T,
): T[] {
  const entries = new Map<string, T>();

  for (const play of plays) {
    const key = getKey(play);
    let entry = entries.get(key);

    if (!entry) {
      entry = createEntry(play);
      entries.set(key, entry);
    }
    entry.total_duration += play.duration;
  }

  return Array.from(entries.values())
    .sort((a, b) => b.total_duration - a.total_duration)
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
      total_duration: Math.floor(entry.total_duration / 1000),
    }));
}

export function rankTracks(plays: Play[]): TrackAggregate[] {
  return rankByDuration(
    plays,
    (play) => `${play.track_name}|${play.artist_name}|${play.album_name}`,
    (play) => ({
      track_name: play.track_name,
      artist_name: play.artist_name,
      album_name: play.album_name,
      spotify_track_uri: play.spotify_track_uri,
      total_duration: 0,
      rank: 0,
    }),
  );
}

export function rankAlbums(plays: Play[]): AlbumAggregate[] {
  return rankByDuration(
    plays,
    (play) => `${play.album_name}|${play.artist_name}`,
    (play) => ({
      album_name: play.album_name,
      artist_name: play.artist_name,
      total_duration: 0,
      rank: 0,
    }),
  );
}

export function rankArtists(plays: Play[]): ArtistAggregate[] {
  return rankByDuration(
    plays,
    (play) => play.artist_name,
    (play) => ({
      artist_name: play.artist_name,
      total_duration: 0,
      rank: 0,
    }),
  );
}

export function sumDurationInSeconds(plays: Play[]): number {
  return Math.floor(
    plays.reduce((total, play) => total + play.duration, 0) / 1000,
  );
}

export function countDistinctArtists(plays: Play[]): number {
  return new Set(plays.map((play) => play.artist_name)).size;
}
