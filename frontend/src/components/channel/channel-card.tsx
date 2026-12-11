import {
  BadgeCheckIcon,
  BlocksIcon,
  Building2Icon,
  GroupIcon,
  RadioIcon,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { Channel } from "./types";
import { getChannelDisplayNameWithAbbreviations } from "./utils";

interface ChannelCardProps {
  channel: Channel;
  xmltvDataSource: string;
}

export function ChannelCard({ channel, xmltvDataSource }: ChannelCardProps) {
  return (
    <Link
      className="focus:ring-primary h-full focus:ring-2 focus:outline-hidden"
      href={`/channel/${channel.channel_slug}?source=${xmltvDataSource}`}
      passHref
    >
      <Card
        className={`bg-card flex flex-col gap-2 p-0 ${
          channel.program_count === 0 ? "bg-muted grayscale" : "bg-card"
        }`}
      >
        <CardHeader className="flex flex-row items-center justify-between px-4 py-1 pb-0">
          {channel.channel_logo.light !== "N/A" && (
            <div>
              <img
                alt={getChannelDisplayNameWithAbbreviations(channel)}
                className="block h-12 w-24 object-contain dark:hidden"
                src={channel.channel_logo.light || "/placeholder.svg"}
              />
              <img
                alt={getChannelDisplayNameWithAbbreviations(channel)}
                className="hidden h-12 w-24 object-contain dark:block"
                src={channel.channel_logo.dark || "/placeholder.svg"}
              />
            </div>
          )}
          <div className="text-right">
            <CardTitle className="text-sm font-bold">
              {getChannelDisplayNameWithAbbreviations(channel)}
            </CardTitle>
            {channel.channel_number !== "N/A" && (
              <CardDescription>
                Channel {channel.channel_number}
              </CardDescription>
            )}
          </div>
        </CardHeader>
        <CardContent className="grow px-4 py-1">
          <div className="text-12px flex flex-wrap gap-1">
            {channel.channel_group &&
            channel.channel_group !== "N/A" &&
            channel.channel_group.toLowerCase() !== "unknown" ? (
              <Badge className="bg-primary/10 text-primary focus-visible:ring-primary/20 dark:bg-primary/10 dark:text-primary dark:focus-visible:ring-primary/40 [a&]:hover:bg-primary/5 dark:[a&]:hover:bg-primary/5 px-1.5 py-0.5 text-xs font-medium focus-visible:outline-none">
                <Building2Icon className="size-3" />
                &nbsp; {channel.channel_group}
              </Badge>
            ) : (
              <Badge className="font-semibold italic" variant="outline">
                No Owner/Operator
              </Badge>
            )}
          </div>
          <ScrollArea className="w-full">
            <div className="text-10px flex flex-wrap gap-2 pt-1">
              {channel.other_data?.channel_specs &&
              channel.other_data.channel_specs !== "N/A" ? (
                <Badge
                  className="text-card-foreground/60 px-1.5 py-0.5 text-xs"
                  variant="outline"
                >
                  <RadioIcon className="size-3" />
                  &nbsp; {channel.other_data.channel_specs}
                </Badge>
              ) : (
                <Badge
                  className="text-card-foreground/60 italic"
                  variant="outline"
                >
                  No Channel Specs
                </Badge>
              )}

              {channel.other_data?.channel_type &&
              channel.other_data.channel_type !== "N/A" &&
              channel.other_data.channel_type !== "(none)" ? (
                <Badge
                  className="text-card-foreground/60 px-1.5 py-0.5 text-xs"
                  variant="outline"
                >
                  <GroupIcon className="size-3" />
                  &nbsp; {channel.other_data.channel_type}
                </Badge>
              ) : (
                <Badge
                  className="text-card-foreground/60 italic"
                  variant="outline"
                >
                  No Channel Type
                </Badge>
              )}
              {channel.other_data?.channel_availability &&
                channel.other_data.channel_availability !== "N/A" &&
                channel.other_data.channel_availability !== "(none)" && (
                  <Badge className="text-card-foreground/60" variant="outline">
                    <BadgeCheckIcon />
                    {channel.other_data.channel_availability}
                  </Badge>
                )}
              {channel.other_data?.channel_packages &&
                channel.other_data.channel_packages !== "N/A" &&
                channel.other_data.channel_packages !== "(none)" && (
                  <Badge className="text-card-foreground/60" variant="outline">
                    <BlocksIcon />
                    {channel.other_data.channel_packages}
                  </Badge>
                )}
            </div>
            <ScrollBar className="h-1.5" orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>
    </Link>
  );
}
