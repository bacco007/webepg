/**
 * Mogged-style graph for a free-to-air callsign history.
 * Each station is one row. Spans are the names and affiliations along that row.
 */

export type FtaGroupBy =
  | "affiliation"
  | "coverage"
  | "market"
  | "originalMarket"
  | "state";

export const FTA_TEXT_SIZES = ["sm", "md", "lg"] as const;

export type FtaTextSize = (typeof FTA_TEXT_SIZES)[number];

export interface FtaSpan {
  approximate: boolean;
  from: number | string;
  fromDecimal: number;
  genre: string;
  id: string;
  lane: number;
  name: string;
  notes?: string;
  ongoing: boolean;
  owner?: string;
  to?: number | string;
  toDecimal: number;
}

export interface FtaStationEvent {
  id: string;
  label: string;
  note?: string;
  stations: string[];
  type?: string;
  when: string;
  whenDecimal: number;
}

export interface FtaStation {
  affiliation: string;
  coverage: string;
  end: number;
  events: FtaStationEvent[];
  id: string;
  laneCount: number;
  market: string;
  note?: string;
  originalMarket: string;
  spans: FtaSpan[];
  start: number;
  state: string;
}

export interface FtaStationLink {
  from: string[];
  id: string;
  label: string;
  note?: string;
  showEvent: boolean;
  stations: string[];
  to: string[];
  type: "link" | "merge" | "split";
  until?: string;
  untilDecimal?: number;
  when: string;
  whenDecimal: number;
}

export interface FtaStationGroup {
  id: string;
  label: string;
  stations: FtaStation[];
}

export interface FtaPlacedRow {
  height: number;
  stationId: string;
  top: number;
}

export interface FtaRowPlacement {
  height: number;
  rows: FtaPlacedRow[];
}

export interface FtaLinkCurve {
  d: string;
  directed: boolean;
  fill: string;
  fillOpacity: number;
  hot: boolean;
  id: string;
  label: string;
  opacity: number;
  strokeWidth: number;
  title: string;
  type: "link" | "merge" | "split";
}

export interface FtaGraphEvent {
  id: string;
  label: string;
  note?: string;
  type: string;
  when: number | string;
  whenDecimal: number;
}

export interface GenreStyle {
  fill: string;
  ink: string;
  outline: boolean;
}

export interface GraphScale {
  barHeight: number;
  fontSize: number;
  laneGap: number;
  rowPad: number;
}

export interface FtaGraphModel {
  axisEnd: number;
  axisStart: number;
  description: string;
  events: FtaGraphEvent[];
  genres: string[];
  links: FtaStationLink[];
  stations: FtaStation[];
}
