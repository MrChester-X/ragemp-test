import { DeliveryEvents } from '../../../shared/delivery/events';
import type { BoxState } from '../../../shared/delivery/types';
import { DeliveryVariables } from '../../../shared/delivery/variables';
import type { Shift } from '../types';
import { createVan, destroyVan } from '../van/spawn';

const shifts = new Map<number, Shift>();

export function getShift(player: PlayerMp): Shift | undefined {
  return shifts.get(player.id);
}

export function isOnShift(player: PlayerMp): boolean {
  return shifts.has(player.id);
}

export function isOwnVan(player: PlayerMp, vehicle: VehicleMp): boolean {
  return getShift(player)?.van === vehicle;
}

export function setBoxState(player: PlayerMp, state: BoxState): void {
  player.setVariable(DeliveryVariables.BoxState, state);
}

export function startShift(player: PlayerMp): void {
  if (isOnShift(player)) return;

  const van = createVan(player);
  if (!van) {
    player.notify('Нет свободных парковок, попробуйте позже');
    return;
  }

  shifts.set(player.id, {
    van,
    order: null,
    previousPoint: null,
    deliveries: 0,
    earnings: 0,
    isInVan: false,
    isNearBase: true,
    currentStop: null,
    abandonTimer: null,
  });
  player.call(DeliveryEvents.SetVanBlip, [van.position]);
  player.notify('Смена начата. Садитесь в фургон');
}

export function discardShift(player: PlayerMp): void {
  const shift = getShift(player);
  if (!shift) return;

  shifts.delete(player.id);
  clearTimeout(shift.abandonTimer ?? undefined);
  destroyVan(shift.van);
}

export function endShift(player: PlayerMp): void {
  const shift = getShift(player);
  if (!shift) return;

  discardShift(player);
  setBoxState(player, null);
  player.call(DeliveryEvents.SetVanBlip, [null]);
  player.call(DeliveryEvents.SetOrder, [null]);
  player.call(DeliveryEvents.SetAbandonTimer, [null]);
  player.notify(`Смена завершена. Точек: ${shift.deliveries}, заработано: $${shift.earnings}`);
}
