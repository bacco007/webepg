export interface AdditionalChannel {
  chanbouq: string;
  chancomp: string;
  chanlcnfet: string;
  chanlcnfox: string;
  chanlcnfta1: string;
  chanlcnfta2: string;
  chanlcnfta3: string;
  channel_availability: string;
  channel_group: string;
  channel_id: string;
  channel_name: string;
  channel_name_location: string;
  channel_name_real: string;
  channel_number: string;
  channel_packages: string;
  channel_slug: string;
  channel_type: string;
  channel_url: string;
  chantype: string;
  chlogo_dark: string;
  chlogo_light: string;
  guidelink: string;
  id: string;
}

export interface AdditionalChannelsResponse {
  channels: AdditionalChannel[];
  count: number;
}

export interface AdditionalChannelResponse {
  chanbouq: string;
  chancomp: string;
  chanlcnfet: string;
  chanlcnfox: string;
  chanlcnfta1: string;
  chanlcnfta2: string;
  chanlcnfta3: string;
  channel_availability: string;
  channel_group: string;
  channel_id: string;
  channel_name: string;
  channel_name_location: string;
  channel_name_real: string;
  channel_number: string;
  channel_packages: string;
  channel_slug: string;
  channel_type: string;
  channel_url: string;
  chantype: string;
  chlogo_dark: string;
  chlogo_light: string;
  guidelink: string;
  id: string;
}

export interface CreateChannelRequest {
  chanbouq?: string;
  chancomp?: string;
  chanlcnfet?: string;
  chanlcnfox?: string;
  chanlcnfta1?: string;
  chanlcnfta2?: string;
  chanlcnfta3?: string;
  channel_availability?: string;
  channel_group?: string;
  channel_id: string;
  channel_name: string;
  channel_name_location?: string;
  channel_name_real?: string;
  channel_number?: string;
  channel_packages?: string;
  channel_slug: string;
  channel_type?: string;
  channel_url?: string;
  chantype?: string;
  chlogo_dark?: string;
  chlogo_light?: string;
  guidelink: string;
  id?: string;
}

export interface UpdateChannelRequest extends Partial<CreateChannelRequest> {}

export interface ApiErrorResponse {
  error: string;
  error_code: string;
  error_type: string;
  status_code: number;
}

export interface CreateChannelResponse {
  channel: AdditionalChannel;
  message: string;
}

export interface UpdateChannelResponse {
  channel: AdditionalChannel;
  message: string;
}

export interface DeleteChannelResponse {
  message: string;
}
