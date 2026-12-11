export interface Program {
  categories?: string[];
  channel?: string;
  description?: string;
  end: string;
  end_time: string;
  guideid: string;
  new?: boolean;
  premiere?: boolean;
  rating?: string;
  start: string;
  start_time: string;
  subtitle?: string;
  title: string;
}

export interface Channel {
  channel: {
    id: string;
    name: {
      clean: string;
      location?: string;
      real?: string;
    };
    icon: {
      light: string;
      dark: string;
    };
    slug: string;
    lcn: string;
  };
  channel_group?: string;
  programs: Program[];
}

export interface TVGuideData {
  channels: Channel[];
  date: string;
  date_pulled: string;
  query: string;
  source: string;
}

export interface DateData {
  data: string[];
  date: string;
  query: string;
  source: string;
}

// Add channel data types based on the API response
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
  channel_number: string;
  channel_slug: string;
  channel_url: string;
  chlogo: string;
  guidelink: string;
  other_data: {
    channel_type: string;
    channel_specs: string;
  };
  program_count: number;
}

export interface ChannelsResponse {
  data: {
    channels: ChannelData[];
  };
  date_pulled: string;
  query: string;
  source: string;
}
