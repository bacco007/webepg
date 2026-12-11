/**
 * Turns the free-to-air timeline provider into rows for the history graph.
 * Dates in the source use year.month, where the part after the dot is the
 * month (1962.11 is November 1962), matching yearMonthToDecimal.
 */

import {
  formatYearMonth,
  yearMonthToDecimal,
} from "@/components/timeline/utils";
import type {
  ChannelSpan,
  StationEvent,
  StationLink,
  StationMetadata,
  TimelineProvider,
} from "@/lib/timeline-data";
import { channelMetadata, channelSpans } from "@/lib/timeline-data";
import { ausfta } from "@/lib/timeline-providers/aus_fta";
import type {
  FtaGraphEvent,
  FtaGraphModel,
  FtaGroupBy,
  FtaLinkCurve,
  FtaPlacedRow,
  FtaRowPlacement,
  FtaSpan,
  FtaStation,
  FtaStationEvent,
  FtaStationGroup,
  FtaStationLink,
  GenreStyle,
  GraphScale,
} from "@/types/fta-graph";

export const FTA_LABEL_WIDTH = 168;
export const FTA_GROUP_HEADER = 32;
export const FTA_AXIS_HEIGHT = 108;

export const FTA_GROUP_MODES = [
  { id: "coverage", label: "Metro/Regional" },
  { id: "affiliation", label: "Current Network Affiliation" },
  { id: "state", label: "State" },
  { id: "market", label: "Current Market" },
  { id: "originalMarket", label: "Original Market" },
] as const satisfies readonly { id: FtaGroupBy; label: string }[];
export const FTA_MIN_PX_PER_YEAR = 4;
export const FTA_MAX_PX_PER_YEAR = 120;

const OUTLINE_GENRES = new Set([
  "Independent",
  "Independent / mixed programming",
  "Independent Television System",
  "Mixed commercial programming",
  "None",
]);

const GENRE_STYLES: Record<string, GenreStyle> = {
  "0–10 Network": { fill: "#a855f7", ink: "#ffffff", outline: false },
  ABC: { fill: "#ffd200", ink: "#1c1917", outline: false },
  "Australian Television Network": {
    fill: "#9f1239",
    ink: "#ffffff",
    outline: false,
  },
  "Great Eastland Television": {
    fill: "#0f766e",
    ink: "#ffffff",
    outline: false,
  },
  Independent: { fill: "#a1a1aa", ink: "#a1a1aa", outline: true },
  "Independent / mixed programming": {
    fill: "#d6d3d1",
    ink: "#d6d3d1",
    outline: true,
  },
  "Independent Television System": {
    fill: "#818cf8",
    ink: "#818cf8",
    outline: true,
  },
  "Mixed commercial programming": {
    fill: "#a8a29e",
    ink: "#a8a29e",
    outline: true,
  },
  "National Nine Network": { fill: "#1e3a8a", ink: "#ffffff", outline: false },
  "National Television Network": {
    fill: "#ea580c",
    ink: "#ffffff",
    outline: false,
  },
  "Network 7": { fill: "#b91c1c", ink: "#ffffff", outline: false },
  "Network 10": { fill: "#7c3aed", ink: "#ffffff", outline: false },
  "Network Ten": { fill: "#6d28d9", ink: "#ffffff", outline: false },
  "Nine Network": { fill: "#2563eb", ink: "#ffffff", outline: false },
  None: { fill: "#71717a", ink: "#71717a", outline: true },
  SBS: { fill: "#00a3e0", ink: "#082f49", outline: false },
  "Seven / Ten": { fill: "#c026d3", ink: "#ffffff", outline: false },
  "Seven Network": { fill: "#e10600", ink: "#ffffff", outline: false },
};

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_MONTH = /^(\d{4})-(\d{2})$/;
const YEAR_ONLY = /^(\d{4})$/;
const SEARCH_WORD_CHAR = /[0-9a-z]/i;
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function fieldValue(raw: object, key: string): unknown {
  if (!Object.hasOwn(raw, key)) {
    return;
  }
  return Reflect.get(raw, key);
}

function extraString(raw: object, key: string): string | undefined {
  const value = fieldValue(raw, key);
  if (typeof value !== "string" || value.length === 0) {
    return;
  }
  return value;
}

function extraBoolean(raw: object, key: string): boolean {
  return fieldValue(raw, key) === true;
}

function isoDayToDecimal(
  yearText: string,
  monthText: string,
  dayText: string
): number {
  const year = Number.parseInt(yearText, 10);
  const month = Number.parseInt(monthText, 10);
  const day = Number.parseInt(dayText, 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return year;
  }
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  const at = Date.UTC(year, month - 1, day);
  return year + (at - start) / (end - start);
}

/**
 * Accepts ISO days (1956-09-16), ISO months, bare years, and the older
 * year.month notation used by the other timeline files.
 */
export function timelinePointToDecimal(value: number | string): number {
  if (typeof value === "number") {
    return yearMonthToDecimal(value);
  }
  const day = ISO_DAY.exec(value);
  if (day?.[1] && day[2] && day[3]) {
    return isoDayToDecimal(day[1], day[2], day[3]);
  }
  const month = ISO_MONTH.exec(value);
  if (month?.[1] && month[2]) {
    const year = Number.parseInt(month[1], 10);
    const monthNumber = Number.parseInt(month[2], 10);
    if (monthNumber < 1 || monthNumber > 12) {
      return year;
    }
    return year + (monthNumber - 1) / 12;
  }
  if (YEAR_ONLY.test(value)) {
    return Number.parseInt(value, 10);
  }
  return yearMonthToDecimal(value);
}

export function formatPoint(value: number | string): string {
  if (typeof value === "number") {
    return formatYearMonth(value);
  }
  const day = ISO_DAY.exec(value);
  if (day?.[1] && day[2] && day[3]) {
    const monthLabel = MONTH_LABELS[Number.parseInt(day[2], 10) - 1];
    if (monthLabel) {
      return `${Number.parseInt(day[3], 10)} ${monthLabel} ${day[1]}`;
    }
  }
  const month = ISO_MONTH.exec(value);
  if (month?.[1] && month[2]) {
    const monthLabel = MONTH_LABELS[Number.parseInt(month[2], 10) - 1];
    if (monthLabel) {
      return `${monthLabel} ${month[1]}`;
    }
  }
  return formatYearMonth(value);
}

const FALLBACK_FILLS = [
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#65a30d",
  "#ea580c",
] as const;

function fallbackStyle(genre: string): GenreStyle {
  let hash = 0;
  for (const char of genre) {
    hash += char.charCodeAt(0);
  }
  const fill = FALLBACK_FILLS[hash % FALLBACK_FILLS.length] ?? "#7c3aed";
  return { fill, ink: "#ffffff", outline: OUTLINE_GENRES.has(genre) };
}

export function genreStyle(genre: string): GenreStyle {
  return GENRE_STYLES[genre] ?? fallbackStyle(genre);
}

function parseSpan(
  callsign: string,
  raw: ChannelSpan,
  axisEnd: number,
  index: number
): FtaSpan | null {
  const fromDecimal = timelinePointToDecimal(raw.from);
  const ongoing = raw.to === undefined;
  const toDecimal = ongoing
    ? axisEnd
    : timelinePointToDecimal(raw.to ?? axisEnd);
  if (!(Number.isFinite(fromDecimal) && Number.isFinite(toDecimal))) {
    return null;
  }

  // A zero-length span still needs a sliver so the affiliation is visible.
  const end = toDecimal <= fromDecimal ? fromDecimal + 1 / 12 : toDecimal;
  const genre = raw.channel_genre ?? "Unknown";

  return {
    approximate: extraBoolean(raw, "approximate"),
    from: raw.from,
    fromDecimal,
    genre,
    id: `${callsign}-${index}-${String(raw.from)}`,
    lane: 0,
    name: raw.channel_name,
    notes: extraString(raw, "note") ?? raw.channel_notes,
    ongoing,
    owner: extraString(raw, "owner"),
    to: raw.to,
    toDecimal: end,
  };
}

/**
 * Greedy lane packing. Spans that overlap in time (the source has a few)
 * drop onto a second lane instead of painting over each other.
 * `to` is exclusive, so a span that ends where the next begins shares a lane.
 */
function assignLanes(spans: FtaSpan[]): FtaSpan[] {
  const sorted = [...spans].sort(
    (a, b) => a.fromDecimal - b.fromDecimal || a.name.localeCompare(b.name)
  );
  const laneEnds: number[] = [];
  const placed: FtaSpan[] = [];

  for (const span of sorted) {
    let lane = -1;
    for (const [index, end] of laneEnds.entries()) {
      if (end <= span.fromDecimal) {
        lane = index;
        break;
      }
    }
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(span.toDecimal);
    } else {
      laneEnds[lane] = span.toDecimal;
    }
    placed.push({ ...span, lane });
  }

  return placed;
}

function parseStation(
  callsign: string,
  items: ChannelSpan[],
  axisEnd: number,
  meta: StationMetadata | undefined
): FtaStation | null {
  const parsed: FtaSpan[] = [];
  for (const [index, item] of items.entries()) {
    const span = parseSpan(callsign, item, axisEnd, index);
    if (span) {
      parsed.push(span);
    }
  }

  const spans = assignLanes(parsed);
  const first = spans.at(0);
  if (!first) {
    return null;
  }

  let start = first.fromDecimal;
  let end = first.toDecimal;
  let laneCount = first.lane + 1;
  for (const span of spans) {
    if (span.fromDecimal < start) {
      start = span.fromDecimal;
    }
    if (span.toDecimal > end) {
      end = span.toDecimal;
    }
    if (span.lane + 1 > laneCount) {
      laneCount = span.lane + 1;
    }
  }

  return {
    affiliation: meta?.affiliation ?? "Independent",
    coverage: meta?.coverage ?? "Regional",
    end,
    events: [],
    id: callsign,
    laneCount,
    market: meta?.market ?? "",
    note: meta?.note,
    originalMarket: meta?.original_market ?? meta?.market ?? "",
    spans,
    start,
    state: meta?.state ?? "",
  };
}

function parseEvents(
  events: TimelineProvider["data"]["events"]
): FtaGraphEvent[] {
  const parsed: FtaGraphEvent[] = [];
  for (const [index, event] of events.entries()) {
    const whenDecimal = timelinePointToDecimal(event.when);
    if (Number.isFinite(whenDecimal)) {
      parsed.push({
        id: `${event.type}-${index}-${String(event.when)}`,
        label: event.label,
        note: event.note,
        type: event.type,
        when: event.when,
        whenDecimal,
      });
    }
  }
  parsed.sort((a, b) => a.whenDecimal - b.whenDecimal);
  return parsed;
}

function collectGenres(stations: FtaStation[]): string[] {
  const genres: string[] = [];
  const seen = new Set<string>();
  for (const station of stations) {
    for (const span of station.spans) {
      if (!seen.has(span.genre)) {
        seen.add(span.genre);
        genres.push(span.genre);
      }
    }
  }
  genres.sort((a, b) => a.localeCompare(b, "en"));
  return genres;
}

function parseStationEvents(
  events: StationEvent[] | undefined,
  known: ReadonlySet<string>
): Map<string, FtaStationEvent[]> {
  const byStation = new Map<string, FtaStationEvent[]>();
  if (!events) {
    return byStation;
  }
  for (const event of events) {
    const whenDecimal = timelinePointToDecimal(event.when);
    if (!Number.isFinite(whenDecimal)) {
      continue;
    }
    const stations = uniqueKnownStations(event.stations, known);
    if (stations.length === 0) {
      continue;
    }
    const marker: FtaStationEvent = {
      id: event.id,
      label: event.label,
      note: event.note,
      stations,
      type: event.type,
      when: event.when,
      whenDecimal,
    };
    for (const stationId of stations) {
      const list = byStation.get(stationId) ?? [];
      list.push(marker);
      byStation.set(stationId, list);
    }
  }
  for (const list of byStation.values()) {
    list.sort((a, b) => a.whenDecimal - b.whenDecimal);
  }
  return byStation;
}

function uniqueKnownStations(
  ids: readonly string[],
  known: ReadonlySet<string>
): string[] {
  const unique: string[] = [];
  for (const id of ids) {
    if (known.has(id) && !unique.includes(id)) {
      unique.push(id);
    }
  }
  return unique;
}

function parseLinks(
  links: StationLink[] | undefined,
  known: ReadonlySet<string>
): FtaStationLink[] {
  if (!links) {
    return [];
  }
  const parsed: FtaStationLink[] = [];
  for (const link of links) {
    if (
      link.type !== "link" &&
      link.type !== "merge" &&
      link.type !== "split"
    ) {
      continue;
    }
    const stations = uniqueKnownStations(link.from.concat(link.to), known);
    const whenDecimal = timelinePointToDecimal(link.when);
    const untilDecimal = link.until
      ? timelinePointToDecimal(link.until)
      : undefined;
    const untilIsValid =
      untilDecimal === undefined || Number.isFinite(untilDecimal);
    const from = uniqueKnownStations(link.from, known);
    const to = uniqueKnownStations(link.to, known);
    if (stations.length >= 2 && Number.isFinite(whenDecimal) && untilIsValid) {
      parsed.push({
        from,
        id: link.id,
        label: link.label,
        note: link.note,
        showEvent: link.showEvent ?? false,
        stations,
        to,
        type: link.type,
        until: link.until,
        untilDecimal,
        when: link.when,
        whenDecimal,
      });
    }
  }
  return parsed;
}

function stationEventType(type: FtaStationLink["type"]): string {
  if (type === "merge") {
    return "Merge";
  }
  if (type === "split") {
    return "Split";
  }
  return "Link";
}

function appendLinkStationEvents(
  byStation: Map<string, FtaStationEvent[]>,
  links: readonly FtaStationLink[]
): void {
  for (const link of links) {
    if (link.showEvent) {
      const marker: FtaStationEvent = {
        id: `link-${link.id}`,
        label: link.label,
        note: link.note,
        stations: link.from,
        type: stationEventType(link.type),
        when: link.when,
        whenDecimal: link.whenDecimal,
      };
      for (const stationId of link.from) {
        const list = byStation.get(stationId) ?? [];
        list.push(marker);
        byStation.set(stationId, list);
      }
    }
  }
  for (const list of byStation.values()) {
    list.sort((left, right) => left.whenDecimal - right.whenDecimal);
  }
}

export function buildFtaGraph(provider: TimelineProvider): FtaGraphModel {
  const axisEnd = provider.data.axis.end;
  const axisStart = provider.data.axis.start;
  const metadata = provider.data.station_metadata;
  const stations: FtaStation[] = [];

  for (const [callsign, entry] of Object.entries(provider.data.channels)) {
    const station = parseStation(
      callsign,
      channelSpans(entry),
      axisEnd,
      channelMetadata(entry) ?? metadata?.[callsign]
    );
    if (station) {
      stations.push(station);
    }
  }

  stations.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
  const known = new Set<string>();
  for (const station of stations) {
    known.add(station.id);
  }
  const links = parseLinks(provider.data.links, known);
  const eventsByStation = parseStationEvents(
    provider.data.station_events,
    known
  );
  appendLinkStationEvents(eventsByStation, links);
  const stationsWithEvents = stations.map((station) => ({
    ...station,
    events: eventsByStation.get(station.id) ?? [],
  }));

  return {
    axisEnd,
    axisStart,
    description: provider.data.description,
    events: parseEvents(provider.data.events),
    genres: collectGenres(stationsWithEvents),
    links,
    stations: stationsWithEvents,
  };
}

export const ausFtaGraph = buildFtaGraph(ausfta);

export function formatSpanRange(span: FtaSpan): string {
  const fromLabel = formatPoint(span.from);
  const range = span.ongoing
    ? `${fromLabel} – present`
    : `${fromLabel} – ${formatPoint(span.to ?? span.toDecimal)}`;
  if (span.approximate) {
    return `${range} (approx.)`;
  }
  return range;
}

export function currentSpan(station: FtaStation): FtaSpan | undefined {
  let current = station.spans.at(0);
  for (const span of station.spans) {
    if (!current || span.toDecimal >= current.toDecimal) {
      current = span;
    }
  }
  return current;
}

export function stationRowHeight(laneCount: number, scale: GraphScale): number {
  const gaps = Math.max(laneCount - 1, 0) * scale.laneGap;
  return scale.rowPad * 2 + laneCount * scale.barHeight + gaps;
}

export function spanGeometry(
  span: FtaSpan,
  axisStart: number,
  axisEnd: number,
  pxPerYear: number
): { left: number; width: number } | null {
  const from = Math.max(span.fromDecimal, axisStart);
  const to = Math.min(span.toDecimal, axisEnd);
  if (to <= from) {
    return null;
  }
  const left = (from - axisStart) * pxPerYear;
  const width = Math.max((to - from) * pxPerYear - 1, 2);
  return { left, width };
}

export function yearTicks(start: number, end: number, every: number): number[] {
  const ticks: number[] = [start];
  const first = Math.ceil(start / every) * every;
  for (let year = first; year <= end; year += every) {
    if (year !== start) {
      ticks.push(year);
    }
  }
  if (ticks.at(-1) !== end) {
    ticks.push(end);
  }
  return ticks;
}

export function decadeStarts(start: number, end: number): number[] {
  const decades: number[] = [];
  const first = Math.floor(start / 10) * 10;
  for (let year = first; year <= end; year += 10) {
    decades.push(year);
  }
  return decades;
}

export function markerX(
  decimal: number,
  axisStart: number,
  axisEnd: number,
  pxPerYear: number
): number | null {
  if (decimal < axisStart || decimal > axisEnd) {
    return null;
  }
  return (decimal - axisStart) * pxPerYear;
}

export function currentDecimalYear(now = new Date()): number {
  const year = now.getFullYear();
  const start = new Date(year, 0, 1).getTime();
  const end = new Date(year + 1, 0, 1).getTime();
  return year + (now.getTime() - start) / (end - start);
}

function isSearchBoundary(char: string | undefined): boolean {
  if (!char) {
    return true;
  }
  return !SEARCH_WORD_CHAR.test(char);
}

/** Match a whole word so "WIN" hits WIN Television and not Darwin. */
function containsWord(text: string, needle: string): boolean {
  const haystack = text.toLowerCase();
  let from = 0;
  while (from < haystack.length) {
    const index = haystack.indexOf(needle, from);
    if (index === -1) {
      return false;
    }
    const before = index === 0 ? undefined : haystack.at(index - 1);
    const after =
      index + needle.length >= haystack.length
        ? undefined
        : haystack.at(index + needle.length);
    if (isSearchBoundary(before) && isSearchBoundary(after)) {
      return true;
    }
    from = index + 1;
  }
  return false;
}

function metadataMatches(station: FtaStation, needle: string): boolean {
  const fields = [
    station.affiliation,
    station.coverage,
    station.market,
    station.originalMarket,
    station.state,
  ];
  if (station.note) {
    fields.push(station.note);
  }
  for (const field of fields) {
    if (containsWord(field, needle)) {
      return true;
    }
  }
  return false;
}

function spanMatches(station: FtaStation, needle: string): boolean {
  for (const span of station.spans) {
    if (containsWord(span.name, needle)) {
      return true;
    }
    if (containsWord(span.genre, needle)) {
      return true;
    }
    if (span.owner && containsWord(span.owner, needle)) {
      return true;
    }
    if (span.notes && containsWord(span.notes, needle)) {
      return true;
    }
  }
  return false;
}

function stationMatchesQuery(station: FtaStation, needle: string): boolean {
  if (needle.length === 0) {
    return true;
  }
  if (station.id.toLowerCase().includes(needle)) {
    return true;
  }
  if (metadataMatches(station, needle)) {
    return true;
  }
  return spanMatches(station, needle);
}

export function visibleStations(
  stations: FtaStation[],
  query: string,
  enabled: ReadonlySet<string>
): FtaStation[] {
  const needle = query.trim().toLowerCase();
  const result: FtaStation[] = [];
  for (const station of stations) {
    let hasEnabledSpan = false;
    for (const span of station.spans) {
      if (enabled.has(span.genre)) {
        hasEnabledSpan = true;
        break;
      }
    }
    if (hasEnabledSpan && stationMatchesQuery(station, needle)) {
      result.push(station);
    }
  }
  return result;
}

export function spanAriaLabel(stationId: string, span: FtaSpan): string {
  return `${stationId}, ${span.name}, ${span.genre}, ${formatSpanRange(span)}`;
}

const COVERAGE_ORDER = ["Metro", "Regional", "National"] as const;
const AFFILIATION_ORDER = [
  "Seven",
  "Nine",
  "Ten",
  "ABC",
  "SBS",
  "Independent",
  "None",
] as const;
const STATE_ORDER = [
  "NSW",
  "VIC",
  "QLD",
  "SA",
  "WA",
  "TAS",
  "NT",
  "ACT",
  "Remote",
  "National",
] as const;

export function isFtaGroupBy(value: string): value is FtaGroupBy {
  for (const mode of FTA_GROUP_MODES) {
    if (mode.id === value) {
      return true;
    }
  }
  return false;
}

function groupLabel(station: FtaStation, by: FtaGroupBy): string {
  if (by === "coverage") {
    return station.coverage || "Unspecified";
  }
  if (by === "affiliation") {
    return station.affiliation || "Unspecified";
  }
  if (by === "state") {
    return station.state || "Unspecified";
  }
  if (by === "originalMarket") {
    return station.originalMarket || "Unspecified";
  }
  return station.market || "Unspecified";
}

function orderFor(by: FtaGroupBy): readonly string[] | null {
  if (by === "coverage") {
    return COVERAGE_ORDER;
  }
  if (by === "affiliation") {
    return AFFILIATION_ORDER;
  }
  if (by === "state") {
    return STATE_ORDER;
  }
  return null;
}

function groupRank(by: FtaGroupBy, label: string): number {
  const order = orderFor(by);
  if (!order) {
    return 0;
  }
  for (const [index, item] of order.entries()) {
    if (item === label) {
      return index;
    }
  }
  return order.length;
}

export function groupStations(
  stations: readonly FtaStation[],
  by: FtaGroupBy
): FtaStationGroup[] {
  const buckets = new Map<string, FtaStation[]>();
  for (const station of stations) {
    const label = groupLabel(station, by);
    const existing = buckets.get(label);
    if (existing) {
      existing.push(station);
    } else {
      buckets.set(label, [station]);
    }
  }
  const groups: FtaStationGroup[] = [];
  for (const [label, members] of buckets) {
    groups.push({ id: `${by}:${label}`, label, stations: members });
  }
  groups.sort((a, b) => {
    const rank = groupRank(by, a.label) - groupRank(by, b.label);
    if (rank !== 0) {
      return rank;
    }
    return a.label.localeCompare(b.label);
  });
  return groups;
}

export function placeStationRows(
  groups: readonly FtaStationGroup[],
  collapsed: ReadonlySet<string>,
  scale: GraphScale
): FtaRowPlacement {
  const rows: FtaPlacedRow[] = [];
  let top = 0;
  for (const group of groups) {
    top += FTA_GROUP_HEADER;
    if (collapsed.has(group.id)) {
      continue;
    }
    for (const station of group.stations) {
      const height = stationRowHeight(station.laneCount, scale);
      rows.push({ height, stationId: station.id, top });
      top += height;
    }
  }
  return { height: top, rows };
}

export function decadeJumps(start: number, end: number): number[] {
  const years = [start];
  for (const year of decadeStarts(start, end)) {
    if (year > start && year < end) {
      years.push(year);
    }
  }
  return years;
}

export function linksForStation(
  links: readonly FtaStationLink[],
  stationId: string
): FtaStationLink[] {
  const matched: FtaStationLink[] = [];
  for (const link of links) {
    if (link.stations.includes(stationId)) {
      matched.push(link);
    }
  }
  return matched;
}

export function formatLinkRange(link: FtaStationLink): string {
  if (link.until) {
    return `${formatPoint(link.when)} – ${formatPoint(link.until)}`;
  }
  return formatPoint(link.when);
}

export function formatLinkParties(link: FtaStationLink): string {
  const from = link.from.join(", ");
  if (link.to.length === 0) {
    return from;
  }
  return `${from} → ${link.to.join(", ")}`;
}

export function linkedStationIds(
  links: readonly FtaStationLink[],
  stations: readonly FtaStation[],
  selectedStationId: string | null
): Set<string> {
  const ids = new Set<string>();
  if (!selectedStationId) {
    return ids;
  }
  ids.add(selectedStationId);
  for (const link of links) {
    if (link.stations.includes(selectedStationId)) {
      for (const id of link.stations) {
        ids.add(id);
      }
    }
  }
  const selected = stations.find((station) => station.id === selectedStationId);
  if (selected) {
    for (const event of selected.events) {
      for (const id of event.stations) {
        ids.add(id);
      }
    }
  }
  return ids;
}

function linkBow(id: string): number {
  let hash = 0;
  for (const char of id) {
    hash += char.charCodeAt(0);
  }
  return 16 + (hash % 4) * 12;
}

function clampedX(
  decimal: number,
  axisStart: number,
  axisEnd: number,
  pxPerYear: number
): number {
  const clamped = Math.min(axisEnd, Math.max(axisStart, decimal));
  return (clamped - axisStart) * pxPerYear;
}

function connectorPath(x: number, y1: number, y2: number, bow: number): string {
  return `M ${x} ${y1} C ${x + bow} ${y1}, ${x + bow} ${y2}, ${x} ${y2}`;
}

function curveStyle(
  hot: boolean,
  hasSelection: boolean
): {
  fill: string;
  fillOpacity: number;
  opacity: number;
  strokeWidth: number;
} {
  if (hot) {
    return { fill: "none", fillOpacity: 0, opacity: 1, strokeWidth: 2.75 };
  }
  if (hasSelection) {
    return { fill: "none", fillOpacity: 0, opacity: 0.12, strokeWidth: 1.25 };
  }
  return { fill: "none", fillOpacity: 0, opacity: 0.45, strokeWidth: 1.5 };
}

function rowsForLink(
  stations: readonly string[],
  byId: ReadonlyMap<string, FtaPlacedRow>
): FtaPlacedRow[] {
  const visible: FtaPlacedRow[] = [];
  for (const id of stations) {
    const row = byId.get(id);
    if (row) {
      visible.push(row);
    }
  }
  visible.sort((a, b) => a.top - b.top);
  return visible;
}

function pushConnector(
  curves: FtaLinkCurve[],
  link: FtaStationLink,
  source: FtaPlacedRow,
  target: FtaPlacedRow,
  x: number,
  bow: number,
  hot: boolean,
  hasSelection: boolean,
  suffix: string,
  directed: boolean
): void {
  const y1 = source.top + source.height / 2;
  const y2 = target.top + target.height / 2;
  const style = curveStyle(hot, hasSelection);
  curves.push({
    ...style,
    d: connectorPath(x, y1, y2, bow),
    directed,
    hot,
    id: `${link.id}-${source.stationId}-${target.stationId}-${suffix}`,
    label: link.label,
    title: `${link.label} (${link.type}): ${formatLinkParties(link)}`,
    type: link.type,
  });
}

function pushDuration(
  curves: FtaLinkCurve[],
  link: FtaStationLink,
  row: FtaPlacedRow,
  x1: number,
  x2: number,
  hot: boolean,
  hasSelection: boolean
): void {
  const style = curveStyle(hot, hasSelection);
  const y = row.top + row.height / 2;
  curves.push({
    ...style,
    d: `M ${x1} ${y} L ${x2} ${y}`,
    directed: false,
    hot,
    id: `${link.id}-${row.stationId}-span`,
    label: link.label,
    strokeWidth: hot ? 4 : style.strokeWidth,
    title: `${link.label}, ${formatLinkRange(link)}: ${formatLinkParties(link)}`,
    type: link.type,
  });
}

function appendDurations(
  curves: FtaLinkCurve[],
  link: FtaStationLink,
  rows: readonly FtaPlacedRow[],
  x1: number,
  x2: number | null,
  hot: boolean,
  hasSelection: boolean
): void {
  if (x2 === null || x2 <= x1) {
    return;
  }
  for (const row of rows) {
    pushDuration(curves, link, row, x1, x2, hot, hasSelection);
  }
}

function appendPeerConnectors(
  curves: FtaLinkCurve[],
  link: FtaStationLink,
  rows: readonly FtaPlacedRow[],
  x1: number,
  x2: number | null,
  bow: number,
  hot: boolean,
  hasSelection: boolean
): void {
  for (const [index, lower] of rows.entries()) {
    const upper = index === 0 ? undefined : rows.at(index - 1);
    if (upper) {
      pushConnector(
        curves,
        link,
        upper,
        lower,
        x1,
        bow,
        hot,
        hasSelection,
        "start",
        false
      );
      if (x2 !== null && x2 > x1) {
        pushConnector(
          curves,
          link,
          upper,
          lower,
          x2,
          bow,
          hot,
          hasSelection,
          "end",
          false
        );
      }
    }
  }
}

function appendDirectedConnectors(
  curves: FtaLinkCurve[],
  link: FtaStationLink,
  fromRows: readonly FtaPlacedRow[],
  toRows: readonly FtaPlacedRow[],
  x1: number,
  x2: number | null,
  bow: number,
  hot: boolean,
  hasSelection: boolean
): void {
  for (const source of fromRows) {
    for (const target of toRows) {
      pushConnector(
        curves,
        link,
        source,
        target,
        x1,
        bow,
        hot,
        hasSelection,
        "start",
        true
      );
      if (x2 !== null && x2 > x1) {
        pushConnector(
          curves,
          link,
          source,
          target,
          x2,
          bow,
          hot,
          hasSelection,
          "end",
          true
        );
      }
    }
  }
}

function appendLinkCurves(
  curves: FtaLinkCurve[],
  link: FtaStationLink,
  fromRows: readonly FtaPlacedRow[],
  toRows: readonly FtaPlacedRow[],
  x1: number,
  x2: number | null,
  hot: boolean,
  hasSelection: boolean
): void {
  const bow = linkBow(link.id);
  if (link.to.length > 0) {
    if (fromRows.length === 0 || toRows.length === 0) {
      return;
    }
    appendDurations(
      curves,
      link,
      fromRows.concat(toRows),
      x1,
      x2,
      hot,
      hasSelection
    );
    appendDirectedConnectors(
      curves,
      link,
      fromRows,
      toRows,
      x1,
      x2,
      bow,
      hot,
      hasSelection
    );
    return;
  }
  if (fromRows.length < 2) {
    return;
  }
  appendDurations(curves, link, fromRows, x1, x2, hot, hasSelection);
  appendPeerConnectors(curves, link, fromRows, x1, x2, bow, hot, hasSelection);
}

export function linkCurves(
  links: readonly FtaStationLink[],
  rows: readonly FtaPlacedRow[],
  axisStart: number,
  axisEnd: number,
  pxPerYear: number,
  selectedStationId: string | null
): FtaLinkCurve[] {
  const byId = new Map(rows.map((row) => [row.stationId, row]));
  const hasSelection = selectedStationId !== null;
  const curves: FtaLinkCurve[] = [];
  for (const link of links) {
    const fromRows = rowsForLink(link.from, byId);
    const toRows = rowsForLink(link.to, byId);
    const x1 = clampedX(link.whenDecimal, axisStart, axisEnd, pxPerYear);
    const x2 =
      link.untilDecimal === undefined
        ? null
        : clampedX(link.untilDecimal, axisStart, axisEnd, pxPerYear);
    const hot =
      selectedStationId !== null && link.stations.includes(selectedStationId);
    appendLinkCurves(curves, link, fromRows, toRows, x1, x2, hot, hasSelection);
  }
  curves.sort((a, b) => {
    if (a.hot === b.hot) {
      return 0;
    }
    if (a.hot) {
      return 1;
    }
    return -1;
  });
  return curves;
}
