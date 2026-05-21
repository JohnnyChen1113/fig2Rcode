export interface RscriptStatus {
  available: boolean;
  checkedAt: string;
  path?: string;
  version?: string;
  error?: string;
}

export interface RuntimeStatus {
  ok: boolean;
  rAvailable: boolean;
  appVersion: string;
  message: string;
  rscript: RscriptStatus;
}

