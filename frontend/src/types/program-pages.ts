export interface Channel {
  group: string;
  icon: {
    light: string;
    dark: string;
  };
  id: string;
  lcn: string;
  name: string;
  slug: string;
}

export interface Program {
  categories: string[];
  description: string;
  end: string;
  episode: string;
  original_air_date: string;
  rating: string;
  start: string;
  subtitle: string;
  title: string;
}

export interface ChannelPrograms {
  channel: Channel;
  programs: {
    [date: string]: Program[];
  };
}

export interface ProgramPageData {
  channels: ChannelPrograms[];
  date_pulled: string;
  end_date: string;
  query: string;
  source: string;
  start_date: string;
  timezone: string;
}

export interface ChannelCardProps {
  channelData: ChannelPrograms;
  onNavigate: () => void;
  onNavigateToFullWeek: (channelSlug: string) => void;
}
