export interface AppError {
  name: string;
  message: string;
  code?: string;
  status?: number;
  cause?: unknown;
}

