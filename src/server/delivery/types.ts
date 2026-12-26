import type { OrderStage } from '../../shared/delivery/types';
import type { Position } from '../../shared/types';

export interface DeliveryPoint {
  stop: Position;
  dropoff: Position;
}

export interface Order {
  point: DeliveryPoint;
  stage: OrderStage;
  payment: number;
}

export interface Shift {
  van: VehicleMp;
  order: Order | null;
  previousPoint: DeliveryPoint | null;
  deliveries: number;
  earnings: number;
  isInVan: boolean;
  isNearBase: boolean;
  currentStop: DeliveryPoint | null;
  abandonTimer: NodeJS.Timeout | null;
}
