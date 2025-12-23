export type ProcessingMode = 'edit' | 'create';

export interface EditConfig {
  date: string;
  time: string;
  timezone: string;
  customFormat?: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  error: string | null;
  resultImage: string | null;
}

export enum AppStep {
  UPLOAD = 'UPLOAD',
  CONFIGURE = 'CONFIGURE',
  RESULT = 'RESULT',
}
