"use client";

import NumberFlow from "@number-flow/react";
import { CalendarDays, Film, Globe, Loader2, Tv } from "lucide-react";
import { useEffect, useState } from "react";
import type { Channel } from "@/components/channel/types";
import { Card } from "@/components/ui/card";
import { getCookie } from "@/lib/cookies";
import { ErrorAlert } from "@/lib/error-handling";

// Constants for better maintainability
const DEFAULT_DATA_SOURCE = "xmlepg_FTASYD";
const DEFAULT_TIMEZONE = "UTC";
const STAT_CARDS_CONFIG = [
  { icon: Globe, title: "Total Sources Available" },
  { icon: CalendarDays, title: "Selected Source: Days" },
  { icon: Tv, title: "Selected Source: Channels" },
  { icon: Film, title: "Selected Source: Programs" },
] as const;

interface EPGStats {
  channels: number;
  days: number;
  programs: number;
  sources: number;
}

interface ApiResponse {
  data: {
    channels: Channel[];
  };
  date_pulled: string;
  query: string;
  source: string;
}

interface DatesResponse {
  data: string[];
  date: string;
  query: string;
  source: string;
}

interface Source {
  group: string;
  id: string;
  location: string;
  logo?: {
    dark: string;
    light: string;
  };
  subgroup: string;
  url: string;
}

// Helper function to validate API response
function validateApiResponse(
  channelsData: unknown,
  datesData: unknown,
  sourcesData: unknown
): boolean {
  // Check channels data structure: { date_pulled, query, source, data: { channels: Channel[] } }
  const isValidChannelsData = Boolean(
    channelsData &&
      typeof channelsData === "object" &&
      "data" in channelsData &&
      channelsData.data &&
      typeof channelsData.data === "object" &&
      "channels" in channelsData.data &&
      Array.isArray(channelsData.data.channels)
  );

  // Check dates data structure: { date, query, source, data: string[] }
  const isValidDatesData = Boolean(
    datesData &&
      typeof datesData === "object" &&
      "data" in datesData &&
      Array.isArray(datesData.data)
  );

  // Check sources data structure: Source[]
  const isValidSourcesData = Boolean(sourcesData && Array.isArray(sourcesData));

  return isValidChannelsData && isValidDatesData && isValidSourcesData;
}

// Helper function to fetch and validate API responses
async function fetchApiData(xmltvdatasource: string, timezone: string) {
  const [channelsResponse, datesResponse, sourcesResponse] = await Promise.all([
    fetch(`/api/py/channels/${xmltvdatasource}`),
    fetch(
      `/api/py/dates/${xmltvdatasource}?timezone=${encodeURIComponent(timezone)}`
    ),
    fetch("/api/py/sources"),
  ]);

  if (!channelsResponse.ok) {
    throw new Error(`Failed to fetch channels: ${channelsResponse.status}`);
  }

  if (!datesResponse.ok) {
    throw new Error(`Failed to fetch dates: ${datesResponse.status}`);
  }

  if (!sourcesResponse.ok) {
    throw new Error(`Failed to fetch sources: ${sourcesResponse.status}`);
  }

  const [channelsData, datesData, sourcesData] = await Promise.all([
    channelsResponse.json(),
    datesResponse.json(),
    sourcesResponse.json(),
  ]);

  if (!validateApiResponse(channelsData, datesData, sourcesData)) {
    throw new Error("Invalid data structure received from API");
  }

  return { channelsData, datesData, sourcesData };
}

// Helper function to calculate stats from API data
function calculateStats(
  channelsData: ApiResponse,
  datesData: DatesResponse,
  sourcesData: Source[]
): EPGStats {
  const days = datesData.data.length;
  const channels = channelsData.data.channels.length;
  const programs = channelsData.data.channels.reduce(
    (total: number, channel: Channel) => total + channel.program_count,
    0
  );
  const sources = sourcesData.length;

  return { channels, days, programs, sources };
}

export function EPGStats() {
  const [stats, setStats] = useState<EPGStats | null>(null);
  const [displayStats, setDisplayStats] = useState<EPGStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const xmltvdatasource =
          (await getCookie("xmltvdatasource")) || DEFAULT_DATA_SOURCE;
        const timezone = (await getCookie("userTimezone")) || DEFAULT_TIMEZONE;

        const { channelsData, datesData, sourcesData } = await fetchApiData(
          xmltvdatasource,
          timezone
        );
        const calculatedStats = calculateStats(
          channelsData as ApiResponse,
          datesData as DatesResponse,
          sourcesData as Source[]
        );
        setStats(calculatedStats);
        setDisplayStats({
          channels: 0,
          days: 0,
          programs: 0,
          sources: 0,
        });
      } catch (fetchError) {
        const errorMessage =
          fetchError instanceof Error
            ? `Failed to load EPG stats: ${fetchError.message}`
            : "Failed to load EPG stats. Please try again later.";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Animate from 0 to real values on next frame so NumberFlow sees a value change
  useEffect(() => {
    const hasStatsToAnimate = stats !== null && displayStats !== null;
    if (!hasStatsToAnimate) {
      return;
    }
    const isStillZeros = Object.values(displayStats).every((n) => n === 0);
    if (!isStillZeros) {
      return;
    }
    const id = requestAnimationFrame(() => {
      setDisplayStats(stats);
    });
    return () => cancelAnimationFrame(id);
  }, [stats, displayStats]);

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="text-primary size-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return <ErrorAlert message={error} />;
  }

  const hasStats = stats !== null && displayStats !== null;
  if (!hasStats) {
    return null;
  }

  const statCards = STAT_CARDS_CONFIG.map((config, index) => ({
    ...config,
    value: [
      displayStats.sources,
      displayStats.days,
      displayStats.channels,
      displayStats.programs,
    ][index],
  }));

  return (
    <section
      aria-label="EPG Statistics Overview"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
    >
      {statCards.map((stat) => (
        <article className="group relative" key={stat.title}>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-lg">{stat.title}</p>
                <p className="text-2xl font-bold tabular-nums">
                  <NumberFlow animated value={stat.value} />
                </p>
              </div>
              <div className="bg-primary/10 w-fit rounded-full p-3">
                <stat.icon className="text-primary h-8 w-8" />
              </div>
            </div>
          </Card>
        </article>
      ))}
    </section>
  );
}
