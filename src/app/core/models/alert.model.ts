export interface PriceAlert {
  id: string;
  symbol: string;
  threshold: number;
  type: 'above' | 'below';
  isActive: boolean;
  triggeredAt?: number;
}

export interface AlertConfig {
  symbol: string;
  threshold: number;
  type: 'above' | 'below';
}

export enum AlertStatus {
  NORMAL = 'normal',
  WARNING = 'warning',
  SUCCESS = 'success',
  DANGER = 'danger'
}