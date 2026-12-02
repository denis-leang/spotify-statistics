"use client";

import React from "react";
import { Card, CardHeader, CardBody, Divider } from "@heroui/react";

import { ActivityTabs, ActivityTab } from "../tabs/activity-tabs";

import { ArtistAggregate, TrackAggregate } from "@/types/music";
import { secondsToString } from "@/utils/time-processing";

interface ActivityTopCardProps {
  title: string;
  tabs: ActivityTab[];
}

export function ActivityTopCard({ title, tabs }: ActivityTopCardProps) {
  return (
    <Card className="flex-1 bg-primary-500 border-primary-400 border-2">
      <CardHeader className="flex bg-primary-700">
        <p className="font-semibold">{title}</p>
      </CardHeader>
      <Divider />
      <CardBody className="p-0">
        <ActivityTabs
          contentClassName="flex w-full items-center justify-center p-4"
          tabs={tabs}
        />
      </CardBody>
    </Card>
  );
}

interface DetailRow {
  label: string;
  value: string;
}

function DetailList({ rows }: { rows: DetailRow[] }) {
  return (
    <ul className="list-disc pl-4 break-words">
      {rows.map((row) => (
        <li key={row.label}>
          <strong>{row.label}:</strong> {row.value}
        </li>
      ))}
    </ul>
  );
}

export function TopArtistDetails({
  artist,
}: {
  artist: ArtistAggregate | null;
}) {
  if (!artist) return <p>No top artist available</p>;

  return (
    <DetailList
      rows={[
        { label: "Artist", value: artist.artist_name },
        {
          label: "Total Duration",
          value: secondsToString(artist.total_duration),
        },
      ]}
    />
  );
}

export function TopTrackDetails({ track }: { track: TrackAggregate | null }) {
  if (!track) return <p>No top track available</p>;

  return (
    <DetailList
      rows={[
        { label: "Track", value: track.track_name },
        { label: "Artist", value: track.artist_name },
        { label: "Album", value: track.album_name },
        {
          label: "Total Duration",
          value: secondsToString(track.total_duration),
        },
      ]}
    />
  );
}
