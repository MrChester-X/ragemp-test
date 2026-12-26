import type { Position } from '../types';

export type OrderStage = 'pickup' | 'carrying';

export type BoxState = 'carrying' | 'delivered' | null;

export interface OrderView {
  stage: OrderStage;
  vanId: number;
  stop: Position;
  dropoff: Position;
}
