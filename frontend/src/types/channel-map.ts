// Channel Map specific types

export interface ChannelData {
  channel_group: string;
  channel_id: string;
  channel_logo: {
    light: string;
    dark: string;
  };
  channel_name: string;
  channel_names: {
    clean: string;
    location: string;
    real: string;
  };
  channel_network?: string;
  channel_number: string;
  channel_slug: string;
  other_data?: {
    channel_type?: string;
    channel_specs?: string;
  };
}

export interface ApiResponse {
  data: {
    channels: ChannelData[];
  };
  date_pulled: string;
  query: string;
  source: string;
}

export interface SourceData {
  group: string;
  id: string;
  location: string;
  logo: {
    light: string;
    dark: string;
  };
  subgroup: string;
  url: string;
}

export interface MergedCell {
  channel: ChannelData | null; // Allow null for empty cells
  endIndex: number;
  startIndex: number;
}

export interface ChannelWithNetworks {
  channelNumber: string;
  locationChannels: Record<string, ChannelData>;
  network: string;
}

export type Density = "comfortable" | "compact";
export type ViewMode = "networks" | "flat";
