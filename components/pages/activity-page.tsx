"use client";

import { useMemo, useState } from "react";

import { ActivityCountCard } from "../cards/activity-count-card";
import {
  ActivityTopCard,
  TopArtistDetails,
  TopTrackDetails,
} from "../cards/activity-top-card";
import { ActivityRecentTracksCard } from "../cards/activity-recent-card";
import { ActivityBreakdownCard } from "../cards/activity-breakdown-card";
import BreakdownHorizontalBarChart from "../charts/breakdown-horizontal-barchart";
import PeriodDropdown from "../dropdowns/period-dropdown";

import { PageShell } from "./page-shell";

import { useListeningBreakdown } from "@/hooks/useListeningBreakdown";
import { usePeriodSummary } from "@/hooks/usePeriodSummary";
import { useRecentTracks } from "@/hooks/useRecentTracks";
import { getBreakdownChart } from "@/utils/chart-data-processing";
import {
  ComparablePeriodKey,
  getPeriod,
  getPeriodOptions,
  Period,
  PERIOD_LABELS,
} from "@/utils/periods";
import { secondsToString } from "@/utils/time-processing";

const PERIOD_OPTIONS = getPeriodOptions([
  "today",
  "this_week",
  "this_month",
  "this_year",
]);

const RECENT_TRACKS_COLUMNS = [
  { key: "played_at", label: "Played At" },
  { key: "track_name", label: "Track Name" },
  { key: "artist_name", label: "Artist Name" },
];

function BreakdownChart({ period }: { period: Period }) {
  const { breakdown } = useListeningBreakdown(period);
  const { data, xTicks, xAxisLabel } = getBreakdownChart(period, breakdown);

  return (
    <div className="w-full pt-6 pb-2">
      <BreakdownHorizontalBarChart
        className="w-full h-[350px]"
        data={data}
        xAxisLabel={xAxisLabel}
        xTicks={xTicks}
        yAxisLabel="Duration"
        yAxisLabelOffset={-155}
      />
    </div>
  );
}

export default function ActivityPageComponent() {
  const [periodKey, setPeriodKey] = useState<ComparablePeriodKey>("today");

  const currentPeriod = useMemo(() => getPeriod(periodKey), [periodKey]);
  const previousPeriod = useMemo(() => getPeriod(periodKey, -1), [periodKey]);
  const labels = PERIOD_LABELS[periodKey];
  const comparisonLabel = labels.previous.toLowerCase();

  const current = usePeriodSummary(currentPeriod);
  const previous = usePeriodSummary(previousPeriod);
  const recent = useRecentTracks();

  const isLoading = current.isLoading || previous.isLoading;

  return (
    <PageShell
      actions={
        <PeriodDropdown
          items={PERIOD_OPTIONS}
          selectedKey={periodKey}
          onSelectionChange={(key) => setPeriodKey(key as ComparablePeriodKey)}
        />
      }
      title="Recent Activity"
    >
      <div className="flex flex-col gap-4 p-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ActivityCountCard
            comparisonLabel={comparisonLabel}
            currentValue={current.totalDuration}
            formatValue={secondsToString}
            isLoading={isLoading}
            previousValue={previous.totalDuration}
            title="Time listened"
          />
          <ActivityCountCard
            comparisonLabel={comparisonLabel}
            currentValue={current.trackCount}
            isLoading={isLoading}
            previousValue={previous.trackCount}
            title="Songs listened"
          />
          <ActivityCountCard
            comparisonLabel={comparisonLabel}
            currentValue={current.artistCount}
            isLoading={isLoading}
            previousValue={previous.artistCount}
            title="Artists listened"
          />
        </div>

        <div className="flex flex-col xl:flex-row gap-4">
          <div className="flex flex-col xl:flex-[2] min-w-0">
            <ActivityBreakdownCard
              tabs={[
                {
                  key: "current",
                  title: labels.current,
                  isLoading: current.isLoading,
                  content: <BreakdownChart period={currentPeriod} />,
                },
                {
                  key: "previous",
                  title: labels.previous,
                  isLoading: previous.isLoading,
                  content: <BreakdownChart period={previousPeriod} />,
                },
              ]}
              title="Listening Breakdown"
            />
          </div>

          <div className="flex flex-col xl:flex-1 gap-4 min-w-0">
            <ActivityTopCard
              tabs={[
                {
                  key: "currentArtist",
                  title: labels.current,
                  isLoading: current.isLoading,
                  content: <TopArtistDetails artist={current.topArtist} />,
                },
                {
                  key: "previousArtist",
                  title: labels.previous,
                  isLoading: previous.isLoading,
                  content: <TopArtistDetails artist={previous.topArtist} />,
                },
              ]}
              title="Most Listened Artist"
            />
            <ActivityTopCard
              tabs={[
                {
                  key: "currentTrack",
                  title: labels.current,
                  isLoading: current.isLoading,
                  content: <TopTrackDetails track={current.topTrack} />,
                },
                {
                  key: "previousTrack",
                  title: labels.previous,
                  isLoading: previous.isLoading,
                  content: <TopTrackDetails track={previous.topTrack} />,
                },
              ]}
              title="Most Listened Track"
            />
          </div>

          <div className="flex flex-col h-[480px] xl:flex-1 min-w-0">
            <ActivityRecentTracksCard
              columns={RECENT_TRACKS_COLUMNS}
              data={recent.recentTracks}
              hasMore={recent.hasMore}
              isLoading={recent.isLoading}
              onLoadMore={recent.loadMore}
            />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
