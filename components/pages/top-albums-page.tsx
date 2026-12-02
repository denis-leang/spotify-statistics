"use client";

import { RankingPage } from "./ranking-page";

import { useTopAlbums } from "@/hooks/useRankings";

const COLUMNS = [
  { key: "album_name", label: "Album Name" },
  { key: "artist_name", label: "Artist Name" },
];

export default function TopAlbumsPageComponent() {
  return (
    <RankingPage
      columns={COLUMNS}
      tableTitle="Top Albums"
      title="Most Listened Albums"
      useRanking={useTopAlbums}
    />
  );
}
