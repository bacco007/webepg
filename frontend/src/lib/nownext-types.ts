export interface Program {
  category: string[];
  desc: string | null;
  episode: string | null;
  lengthstring: string;
  rating: string;
  start: string;
  stop: string;
  subtitle: string;
  title: string;
}

export interface Channel {
  afterNextProgram: Program | null;
  group: string;
  icon: {
    light: string;
    dark: string;
  };
  id: string;
  lcn: string;
  name: {
    clean: string;
    location: string;
    real: string;
  };
  nextProgram: Program | null;
  slug: string;
}

export interface ChannelData {
  afterNextProgram: Program | null;
  channel: Channel;
  currentProgram: Program | null;
  nextProgram: Program | null;
}

export type GroupBy = "none" | "channel_group" | "channel_type";
export type ViewMode = "card" | "table" | "mobile";
