"use client";

import { RankingPage } from "./ranking-page";

import { useTopTracks } from "@/hooks/useRankings";

const COLUMNS = [
  { key: "track_name", label: "Track Name" },
  { key: "artist_name", label: "Artist Name" },
  { key: "album_name", label: "Album Name" },
];

export default function TopSongsPageComponent() {
  return (
    <RankingPage
      columns={COLUMNS}
      tableTitle="Top Tracks"
      title="Most Listened Songs"
      useRanking={useTopTracks}
    />
  );
}
