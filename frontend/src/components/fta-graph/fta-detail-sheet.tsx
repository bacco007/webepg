"use client";

import { XIcon } from "lucide-react";
import { useCallback, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  currentSpan,
  formatLinkRange,
  formatPoint,
  formatSpanRange,
  genreStyle,
} from "@/lib/fta-graph";
import { cn } from "@/lib/utils";
import type {
  FtaSpan,
  FtaStation,
  FtaStationEvent,
  FtaStationLink,
} from "@/types/fta-graph";

interface FtaDetailSheetProps {
  links: FtaStationLink[];
  onClose: () => void;
  selectedSpanId: string | null;
  station: FtaStation | null;
}

function stationPlace(station: FtaStation): string {
  const markets =
    station.originalMarket === station.market
      ? station.market
      : `${station.originalMarket} · ${station.market}`;
  return `${markets} · ${station.state} · ${station.coverage} · ${station.affiliation}`;
}

function eventWhen(event: FtaStationEvent): string {
  if (event.type) {
    return `${formatPoint(event.when)} · ${event.type}`;
  }
  return formatPoint(event.when);
}

function StationEvents({ events }: { events: FtaStationEvent[] }) {
  if (events.length === 0) {
    return null;
  }
  return (
    <div className="px-4">
      <p className="text-sm font-medium">Events</p>
      <ul className="mt-1 space-y-2">
        {events.map((event) => (
          <li className="text-sm" key={event.id}>
            <p>{event.label}</p>
            <p className="text-muted-foreground">{eventWhen(event)}</p>
            {event.note ? (
              <p className="text-muted-foreground">{event.note}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LinkParties({ link }: { link: FtaStationLink }) {
  if (link.to.length === 0) {
    return <p className="text-muted-foreground">{link.from.join(", ")}</p>;
  }
  return (
    <>
      <p className="text-muted-foreground">{`From ${link.from.join(", ")}`}</p>
      <p className="text-muted-foreground">{`To ${link.to.join(", ")}`}</p>
    </>
  );
}

function StationLinks({ links }: { links: FtaStationLink[] }) {
  if (links.length === 0) {
    return null;
  }
  return (
    <div className="px-4">
      <p className="text-sm font-medium">Links</p>
      <ul className="mt-1 space-y-2">
        {links.map((link) => (
          <li className="text-sm" key={link.id}>
            <p>{`${link.label} (${link.type})`}</p>
            <p className="text-muted-foreground">{formatLinkRange(link)}</p>
            <LinkParties link={link} />
            {link.note ? (
              <p className="text-muted-foreground">{link.note}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function overlapsEarlier(spans: FtaSpan[], index: number): boolean {
  const span = spans.at(index);
  if (!span || index === 0) {
    return false;
  }
  for (const [earlierIndex, previous] of spans.entries()) {
    if (earlierIndex >= index) {
      break;
    }
    if (span.fromDecimal < previous.toDecimal) {
      return true;
    }
  }
  return false;
}

export function FtaDetailSheet({
  links,
  onClose,
  selectedSpanId,
  station,
}: FtaDetailSheetProps) {
  const latest = station ? currentSpan(station) : undefined;
  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!station) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, station]);

  if (!station) {
    return null;
  }

  return (
    <aside
      aria-label={`${station.id} history`}
      className="border-border bg-background relative flex h-full min-h-0 w-96 shrink-0 flex-col gap-4 overflow-hidden border-l text-sm"
    >
      <Button
        className="absolute top-4 right-4"
        onClick={handleClose}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        <XIcon />
        <span className="sr-only">Close</span>
      </Button>
      <div className="flex flex-col gap-1.5 p-4 pr-10">
        <h2 className="text-foreground font-medium">{station.id}</h2>
        <p className="text-muted-foreground">{stationPlace(station)}</p>
      </div>
      <p className="text-muted-foreground px-4">
        {`${station.spans.length} affiliations`}
        {latest ? ` · latest name ${latest.name}` : ""}
      </p>
      {station.note ? (
        <p className="text-muted-foreground px-4">{station.note}</p>
      ) : null}
      <StationEvents events={station.events} />
      <StationLinks links={links} />
      <ol className="flex flex-1 flex-col gap-2 overflow-auto px-4 pb-4">
        {station.spans.map((span, index) => {
          const style = genreStyle(span.genre);
          const selected = span.id === selectedSpanId;
          return (
            <li
              className={cn(
                "rounded-md border p-3",
                selected ? "border-primary" : "border-border"
              )}
              key={span.id}
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-sm"
                  style={{
                    backgroundColor: style.outline ? "transparent" : style.fill,
                    boxShadow: style.outline
                      ? `inset 0 0 0 1.5px ${style.fill}`
                      : undefined,
                  }}
                />
                <span className="font-medium">{span.name}</span>
                {overlapsEarlier(station.spans, index) ? (
                  <Badge variant="outline">Overlaps</Badge>
                ) : null}
              </div>
              <p className="text-muted-foreground mt-1">{span.genre}</p>
              <p className="mt-1">{formatSpanRange(span)}</p>
              {span.owner ? (
                <p className="text-muted-foreground mt-1">
                  Owner: {span.owner}
                </p>
              ) : null}
              {span.notes ? (
                <p className="text-muted-foreground mt-1">{span.notes}</p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
