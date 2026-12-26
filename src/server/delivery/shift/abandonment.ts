import { DeliveryZones } from '../../../shared/delivery/config';
import { DeliveryEvents } from '../../../shared/delivery/events';
import { deliveryConfig } from '../config';
import type { Shift } from '../types';
import { isAtStop } from '../zones';
import { endShift, getShift } from './lifecycle';
import { updateWorkplaceHint } from './workplace';

const { van, workplace, deliveryPoints } = deliveryConfig;

const baseZone = mp.colshapes.newCircle(
  workplace.position.x,
  workplace.position.y,
  workplace.vanWaitRadius,
);
const stopZones = deliveryPoints.map((point) => ({
  point,
  shape: mp.colshapes.newCircle(point.stop.x, point.stop.y, DeliveryZones.stopRadius),
}));

function isUnloading({ currentStop, order, previousPoint, van }: Shift): boolean {
  return [order?.point, previousPoint].some(
    (point) => point && (point === currentStop || isAtStop(van, point)),
  );
}

function isAbandoned(shift: Shift): boolean {
  const isWaitingForFirstEntry = shift.order === null && shift.isNearBase;

  return !shift.isInVan && !isWaitingForFirstEntry && !isUnloading(shift);
}

function abandon(player: PlayerMp): void {
  player.notify('Вы слишком долго были вне фургона');
  endShift(player);
  updateWorkplaceHint(player);
}

export function updateAbandonTimer(player: PlayerMp, shift: Shift): void {
  const shouldRun = isAbandoned(shift);
  if (shouldRun === (shift.abandonTimer !== null)) return;

  if (!shouldRun) {
    clearTimeout(shift.abandonTimer ?? undefined);
    shift.abandonTimer = null;
    player.call(DeliveryEvents.SetAbandonTimer, [null]);
    return;
  }

  shift.abandonTimer = setTimeout(() => abandon(player), van.abandonTimeoutMs);
  player.call(DeliveryEvents.SetAbandonTimer, [van.abandonTimeoutMs]);
  player.notify('Вернитесь в фургон, иначе смена завершится');
}

function handleZoneChange(player: PlayerMp, shape: ColshapeMp, isInside: boolean): void {
  const shift = getShift(player);
  if (!shift) return;

  if (shape === baseZone) {
    shift.isNearBase = isInside;
  } else {
    const point = stopZones.find((zone) => zone.shape === shape)?.point;
    if (!point) return;

    if (isInside) shift.currentStop = point;
    else if (shift.currentStop === point) shift.currentStop = null;
  }

  updateAbandonTimer(player, shift);
}

mp.events.add('playerEnterColshape', (player, shape) => handleZoneChange(player, shape, true));
mp.events.add('playerExitColshape', (player, shape) => handleZoneChange(player, shape, false));
