/**
 * Timeline Provider Data Structure
 * Defines different TV providers and their historical timeline data
 */

export interface TimelineProvider {
  as_of?: string;
  category: "Subscription" | "Free-to-Air" | "Satellite" | "Streaming";
  colorBy?: "channel_genre" | "channel_network"; // Which attribute to use for coloring (defaults to channel_genre)
  colorMap?: Record<string, string>; // Optional custom color mapping
  country: string;
  data: TimelineData;
  description: string;
  id: string;
  name: string;
}

export type StationAffiliation =
  | "ABC"
  | "Independent"
  | "Nine"
  | "None"
  | "SBS"
  | "Seven"
  | "Ten";

export type StationCoverage = "Metro" | "National" | "Regional";

export interface StationMetadata {
  affiliation: StationAffiliation;
  coverage: StationCoverage;
  current_affiliation?: string;
  current_owner?: string;
  market: string;
  note?: string;
  original_market: string;
  sources?: string[];
  state: string;
  successor?: string;
}

/** One station: its place in the market and the spans of its history. */
export interface StationRecord extends StationMetadata {
  spans: ChannelSpan[];
}

export type ChannelEntry = ChannelSpan[] | StationRecord;

export interface StationLink {
  from: string[];
  id: string;
  label: string;
  note?: string;
  /** When true, the link is also drawn as a station event on each From station. */
  showEvent?: boolean;
  to: string[];
  type: "licence_grant" | "link" | "merge" | "split";
  until?: string;
  when: string;
}

/** A point in time on one or more stations, such as a callsign change. */
export interface StationEvent {
  id: string;
  label: string;
  note?: string;
  stations: string[];
  type?: string;
  when: string;
}

export interface TimelineData {
  axis: {
    unit: "year";
    start: number;
    end: number;
  };
  channels: Record<string, ChannelEntry>;
  description: string;
  events: TimelineEvent[];
  links?: StationLink[];
  sources?: Record<string, string>;
  station_events?: StationEvent[];
  station_metadata?: Record<string, StationMetadata>;
  title: string;
}

export interface TimelineEvent {
  label: string;
  note?: string;
  sources?: string[];
  type: string;
  when: number | string; // Support string for dates like "2010.10" (October)
}

export interface ChannelSpan {
  approximate?: boolean;
  channel_genre?: string;
  channel_name: string;
  channel_network?: string;
  channel_notes?: string;
  date_precision?: string;
  from: number | string; // Support string for dates like "2010.10" (October)
  note?: string;
  owner?: string;
  to?: number | string; // Support string for dates like "2010.10" (October)
}

export function channelSpans(entry: ChannelEntry): ChannelSpan[] {
  if (Array.isArray(entry)) {
    return entry;
  }
  return entry.spans;
}

export function channelMetadata(
  entry: ChannelEntry
): StationMetadata | undefined {
  if (Array.isArray(entry)) {
    return;
  }
  return {
    affiliation: entry.affiliation,
    coverage: entry.coverage,
    current_affiliation: entry.current_affiliation,
    current_owner: entry.current_owner,
    market: entry.market,
    note: entry.note,
    original_market: entry.original_market,
    sources: entry.sources,
    state: entry.state,
    successor: entry.successor,
  };
}

import { ausfta } from "./timeline-providers/aus_fta";
// Import individual providers
// Note: Static imports are required for TypeScript type checking and Next.js tree-shaking
import { austar } from "./timeline-providers/austar";
import { ectv } from "./timeline-providers/ectv";
import { fetchtv } from "./timeline-providers/fetchtv";
import { foxtelanalogue } from "./timeline-providers/foxtelanalogue";
import { foxteldigital } from "./timeline-providers/foxteldigital";
import { freeview_metro } from "./timeline-providers/freeview_metro";
import { galaxy } from "./timeline-providers/galaxy";
import { ncable } from "./timeline-providers/ncable";
import { optus } from "./timeline-providers/optus";
import { optusitv } from "./timeline-providers/optusitv";
import { selectv } from "./timeline-providers/selectv";
import { skynz } from "./timeline-providers/skynz";
import { tarbs } from "./timeline-providers/tarbs";
import { transact } from "./timeline-providers/transact";
import { ubiworldtv } from "./timeline-providers/ubiworldtv";

// Build providers object from imports
// To add a new provider:
// 1. Create the provider file in timeline-providers/ with an export matching the filename
// 2. Add the import above
// 3. Add it to the object below using the same name
export const timelineProviders: Record<string, TimelineProvider> = {
  ausfta,
  austar,
  ectv,
  fetchtv,
  foxtelanalogue,
  foxteldigital,
  freeview_metro,
  galaxy,
  ncable,
  optus,
  optusitv,
  selectv,
  skynz,
  tarbs,
  transact,
  ubiworldtv,
};

// Helper function to get providers grouped by category
export function getProvidersByCategory(): Record<string, TimelineProvider[]> {
  const grouped: Record<string, TimelineProvider[]> = {};

  for (const provider of Object.values(timelineProviders)) {
    if (!grouped[provider.category]) {
      grouped[provider.category] = [];
    }
    grouped[provider.category].push(provider);
  }

  return grouped;
}

// Helper function to get providers grouped by country and category
export function getProvidersByCountryAndCategory(): Record<
  string,
  Record<string, TimelineProvider[]>
> {
  const grouped: Record<string, Record<string, TimelineProvider[]>> = {};

  for (const provider of Object.values(timelineProviders)) {
    if (!grouped[provider.country]) {
      grouped[provider.country] = {};
    }
    if (!grouped[provider.country][provider.category]) {
      grouped[provider.country][provider.category] = [];
    }
    grouped[provider.country][provider.category].push(provider);
  }

  // Sort providers within each category by name
  for (const country of Object.keys(grouped)) {
    for (const category of Object.keys(grouped[country])) {
      grouped[country][category].sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  return grouped;
}

// Helper function to get all provider IDs
export function getAllProviderIds(): string[] {
  return Object.keys(timelineProviders);
}

// Helper function to get a specific provider
export function getProvider(id: string): TimelineProvider | undefined {
  return timelineProviders[id];
}
