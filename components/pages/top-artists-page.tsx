"use client";

import { RankingPage } from "./ranking-page";

import { useTopArtists } from "@/hooks/useRankings";

const COLUMNS = [{ key: "artist_name", label: "Artist Name" }];

export default function TopArtistsPageComponent() {
  return (
    <RankingPage
      columns={COLUMNS}
      tableTitle="Top Artists"
      title="Most Listened Artists"
      useRanking={useTopArtists}
    />
  );
}
