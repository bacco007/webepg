// API response structure (nested)
export interface AdditionalDataChannelApi {
  chanbouq?: string;
  chancomp?: string | null;
  chanlcnfet?: number | null;
  chanlcnfox?: number | null;
  chanlcnfta1?: number | null;
  chanlcnfta2?: number | null;
  chanlcnfta3?: number | null;
  channel_availability?: string;
  channel_group?: string;
  channel_id: string;
  channel_logo?: {
    light?: string;
    dark?: string;
  };
  channel_name?: string;
  // Legacy flat fields (for backward compatibility)
  channel_name_location?: string;
  channel_name_real?: string;
  channel_names?: {
    clean?: string;
    location?: string;
    real?: string;
  };
  channel_number?: string;
  channel_packages?: string;
  channel_slug?: string;
  channel_type?: string;
  channel_url?: string;
  chantype?: string;
  chlogo?: string;
  chlogo_dark?: string;
  chlogo_light?: string;
  guidelink?: string;
  other_data?: {
    channel_type?: string;
    channel_specs?: string;
    channel_availability?: string;
    channel_packages?: string;
  };
  program_count?: string | number;
}

// Internal normalized structure (flat)
export interface AdditionalDataChannel {
  chanbouq?: string;
  chancomp?: string | null;
  chanlcnfet?: number | null;
  chanlcnfox?: number | null;
  chanlcnfta1?: number | null;
  chanlcnfta2?: number | null;
  chanlcnfta3?: number | null;
  channel_availability?: string;
  channel_group?: string;
  channel_id: string;
  channel_name?: string;
  channel_name_location?: string;
  channel_name_real?: string;
  channel_number?: string;
  channel_packages?: string;
  channel_slug?: string;
  channel_type?: string;
  channel_url?: string | null;
  chantype?: string;
  chlogo?: string;
  chlogo_dark?: string;
  chlogo_light?: string;
  guidelink?: string;
}

export interface AdditionalDataFile {
  file_path: string;
  file_size: number;
  filename: string;
  is_xmlepg: boolean;
  last_modified: string;
  source_id: string;
}

export interface AdditionalDataListResponse {
  count: number;
  files: AdditionalDataFile[];
}

export interface AdditionalDataResponse {
  channel_count: number;
  channels: AdditionalDataChannelApi[];
  file_path: string;
  filename: string;
  is_xmlepg: boolean;
  source_id: string;
}

export interface CreateAdditionalDataRequest {
  channels: AdditionalDataChannel[];
}

export interface UpdateAdditionalDataRequest {
  channels: AdditionalDataChannel[];
}

export interface CreateAdditionalDataResponse {
  channel_count: number;
  file_path: string;
  filename: string;
  is_xmlepg: boolean;
  message: string;
  source_id: string;
}

export interface UpdateAdditionalDataResponse {
  channel_count: number;
  file_path: string;
  filename: string;
  is_xmlepg: boolean;
  message: string;
  source_id: string;
}

export interface DeleteAdditionalDataResponse {
  file_path: string;
  message: string;
}

export interface ApiErrorResponse {
  detail?: string;
  error?: string;
  error_code?: string;
  error_type?: string;
  status_code?: number;
}
