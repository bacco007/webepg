export interface Channel {
  channel_group: string;
  channel_id: string;
  channel_logo: {
    light: string;
    dark: string;
  };
  channel_name: string;
  channel_names?: {
    clean: string;
    location: string;
    real: string;
  };
  channel_number: string | number | null;
  channel_slug: string;
  channel_url: string;
  chlogo: string;
  other_data: {
    channel_type: string;
    channel_specs: string;
    channel_availability?: string;
    channel_packages?: string;
    channel_name_group?: string;
  };
  program_count: number;
  uuid?: string;
}

export interface ApiResponse {
  data: {
    channels: Channel[];
  };
  date_pulled: string;
  query: string;
  source: string;
}

export type ViewMode = "card" | "table";
export type GroupBy =
  | "none"
  | "channel_group"
  | "channel_type"
  | "channel_name_group"
  | "channel_specs";

export interface FilterCounts {
  groupCounts: Record<string, number>;
  nameGroupCounts: Record<string, number>;
  specsCounts: Record<string, number>;
  typeCounts: Record<string, number>;
}
