export interface SourceLogo {
  dark: string;
  light: string;
}

export interface XmltvSource {
  group: string;
  id: string;
  location: string;
  logo?: SourceLogo;
  subgroup: string;
  url: string;
}

export interface SourcesResponse {
  count: number;
  sources: XmltvSource[];
}

export interface CreateSourceRequest {
  group: string;
  id: string;
  location: string;
  logo?: SourceLogo;
  subgroup: string;
  url: string;
}

export interface UpdateSourceRequest extends Partial<CreateSourceRequest> {}

export interface ApiErrorResponse {
  error: string;
  error_code: string;
  error_type: string;
  status_code: number;
}

export interface CreateSourceResponse {
  message: string;
  source: XmltvSource;
}

export interface UpdateSourceResponse {
  message: string;
  source: XmltvSource;
}

export interface DeleteSourceResponse {
  message: string;
}

export type SourceType = "remote" | "local";
