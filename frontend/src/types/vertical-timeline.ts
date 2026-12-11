/**
 * Type definitions for vertical timeline events
 * These are separate from the horizontal timeline channel events
 */

export type VerticalTimelineEventType =
  | "launch"
  | "closure"
  | "merger"
  | "acquisition"
  | "rebrand"
  | "expansion"
  | "technology"
  | "milestone"
  | "partnership"
  | "regulation"
  | "anti-siphoning"
  | "industry"
  | "legal"
  | "business"
  | "super-league-war"
  | "piracy"
  | "subscribers"
  | "other";

export interface VerticalTimelineEvent {
  date: number | string; // Format: 1995 or 1995.8 (August 1995)
  description?: string;
  event_type: VerticalTimelineEventType[]; // Array of event types
  id: string;
  providers: string[]; // IDs of providers this event relates to
  tags?: string[]; // Additional custom tags
  title: string;
}

export interface VerticalTimelineEventCollection {
  events: VerticalTimelineEvent[];
  metadata?: {
    title?: string;
    description?: string;
    lastUpdated?: string;
  };
}
