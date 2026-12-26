import { DeliveryZones } from '../../shared/delivery/config';
import type { Position } from '../../shared/types';
import { isWithinRadius2d } from '../../shared/utils/distance';
import type { DeliveryPoint } from './types';

const SYNC_TOLERANCE = 1.5;

export function isNear(entity: EntityMp, target: Position, radius: number): boolean {
  return isWithinRadius2d(entity.position, target, radius + SYNC_TOLERANCE);
}

export function isAtStop(entity: EntityMp, { stop }: DeliveryPoint): boolean {
  return isNear(entity, stop, DeliveryZones.stopRadius);
}
