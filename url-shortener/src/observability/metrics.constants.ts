export const MetricLabelNames = {
  STATUS: 'status',
  METHOD: 'method',
  ENDPOINT: 'endpoint',
  OPERATION: 'operation',
} as const;

export enum RedirectStatus {
  SUCCESS = 'success',
  NOT_FOUND = 'not_found',
}

export enum DbOperation {
  CREATE = 'create',
  REDIRECT = 'redirect',
}
