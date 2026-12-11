/**
 * Timeline Types
 * Type definitions for the Timeline component
 */

export type YearNumber = number | string; // Support string for dates like "2010.10" (October)

export type TimelineEventType =
  | "Launch"
  | "Added"
  | "Removal"
  | "Rename"
  | "Move"
  | "Split"
  | "Merge"
  | "News";

export interface TimelineEventBase {
  href?: string; // optional link to more details
  label?: string; // short text for display
  note?: string; // longer description (tooltip/popover)
  type: TimelineEventType;
  when: YearNumber; // decimal year allowed (e.g., 2001.5 = mid-2001)
}

export type RenameEvent = TimelineEventBase & {
  type: "Rename";
  fromName: string;
  toName: string;
  genre?: string;
};

export type MoveEvent = TimelineEventBase & {
  type: "Move";
  fromNumber: number | string;
  toNumber: number | string;
  genre?: string;
};

export type SplitEvent = TimelineEventBase & {
  type: "Split";
  children: string[]; // new channel names
  genre?: string;
};

export type MergeEvent = TimelineEventBase & {
  type: "Merge";
  parents: string[]; // names that merged
  genre?: string;
};

export type SimpleEvent = TimelineEventBase & {
  type: "Launch" | "Added" | "Removal";
  genre?: string;
};

export type TimelineEvent =
  | RenameEvent
  | MoveEvent
  | SplitEvent
  | MergeEvent
  | SimpleEvent;

export interface TimelineSpan {
  channelGenre?: string; // Original channel genre (preserved for icon detection)
  class?: string; // CSS token for styling
  from: YearNumber; // inclusive
  genre?: string; // Channel genre for color coding
  href?: string;
  note?: string;
  text: string;
  to?: YearNumber; // exclusive, if not provided, assumes timeline end year
}

export interface TimelineRow {
  events?: TimelineEvent[];
  id: string; // unique key
  label: string; // e.g., "Channel number 5"
  spans: TimelineSpan[];
}

// Unified timeline item that can be either a span or event
export interface TimelineItem {
  // Channel information
  channelId: string;
  channelLabel: string;
  class?: string;
  eventType?: TimelineEventType; // Only for events
  genre?: string;
  href?: string;
  id: string;
  label?: string;
  note?: string;
  text: string;
  to?: YearNumber; // Only for spans
  type: "span" | "event";
  when: YearNumber;
}

// Single unified timeline document
export interface TimelineDocV2 {
  axis: TimelineAxis;
  description: string;
  eventTypes?: Record<TimelineEventType, string>;
  items: TimelineItem[]; // Single flat array of all items
  style?: {
    gap: number;
    labelWidth: number;
    pxPerYear: number;
    rowHeight: number;
    spanPadding: number;
  };
  title: string;
}

export interface TimelineAxis {
  end: YearNumber; // exclusive upper bound
  start: YearNumber;
  tickEvery?: number;
  unit: "year";
}

export interface TimelineStyle {
  gap?: number; // px between rows
  labelWidth?: number; // px
  pxPerYear?: number; // px per year (controls overall width)
  rowHeight?: number; // px
  spanPadding?: number; // px inner padding
}

export interface TimelineDoc {
  axis: TimelineAxis;
  colorMap?: Record<string, string>; // Custom color mapping for genres/networks
  eventTypes?: Record<TimelineEventType, string>; // dictionary for legend/tooltip
  rows: TimelineRow[];
  style?: TimelineStyle;
  title?: string;
}

export interface TimelineProps {
  className?: string;
  doc: TimelineDoc;
  error?: string | null;
  isLoading?: boolean;
  onEventClick?: (event: TimelineEvent) => void;
  onSpanClick?: (span: TimelineSpan) => void;
}

export interface TimelineHeaderProps {
  axis: TimelineAxis;
  labelWidth: number;
  style: Required<TimelineStyle>;
}

export interface TimelineRowProps {
  axis: TimelineAxis;
  colorMap?: Record<string, string>; // Custom color mapping
  eventTypeBadge: Record<TimelineEventType, string>;
  labelWidth: number;
  onEventClick?: (event: TimelineEvent) => void;
  onSpanClick?: (span: TimelineSpan) => void;
  row: TimelineRow;
  style: Required<TimelineStyle>;
  ticks: number[];
  trackWidth: number;
}

export interface TimelineEventProps {
  axis: TimelineAxis;
  event: TimelineEvent;
  eventTypeBadge: Record<TimelineEventType, string>;
  onEventClick?: (event: TimelineEvent) => void;
  style: Required<TimelineStyle>;
}

export interface TimelineSpanProps {
  axis: TimelineAxis;
  colorMap?: Record<string, string>; // Custom color mapping
  onSpanClick?: (span: TimelineSpan) => void;
  span: TimelineSpan;
  style: Required<TimelineStyle>;
}
