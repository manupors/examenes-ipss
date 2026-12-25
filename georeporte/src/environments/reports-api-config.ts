export interface ReportsApiConfig {
  url: string;
  pageParam: string;
  limitParam: string;
  searchParam: string;
  extraParams: Record<string, string>;
  /** false: el servicio simula las escrituras y no las conserva. */
  persistent: boolean;
}
