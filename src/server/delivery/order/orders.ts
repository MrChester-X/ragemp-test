import { DeliveryEvents } from '../../../shared/delivery/events';
import type { OrderView } from '../../../shared/delivery/types';
import type { Position } from '../../../shared/types';
import { deliveryConfig } from '../config';
import { setBoxState } from '../shift/lifecycle';
import type { DeliveryPoint, Order, Shift } from '../types';

function pickDeliveryPoint(previous: DeliveryPoint | null): DeliveryPoint {
  const candidates = deliveryConfig.deliveryPoints.filter((point) => point !== previous);

  return candidates[Math.floor(Math.random() * candidates.length)];
}

function calculatePayment(from: Position, to: Position): number {
  const { base, perMeter } = deliveryConfig.payment;

  return Math.round(base + Math.hypot(from.x - to.x, from.y - to.y) * perMeter);
}

function sendOrder(player: PlayerMp, { van }: Shift, { point, stage }: Order): void {
  const view: OrderView = { ...point, stage, vanId: van.id };
  player.call(DeliveryEvents.SetOrder, [view]);
}

export function assignOrder(player: PlayerMp, shift: Shift): void {
  shift.previousPoint = shift.order?.point ?? null;
  const point = pickDeliveryPoint(shift.previousPoint);

  shift.order = {
    point,
    stage: 'pickup',
    payment: calculatePayment(shift.van.position, point.stop),
  };
  sendOrder(player, shift, shift.order);
  player.notify('Новый заказ: езжайте к точке на карте');
}

export function takeBox(player: PlayerMp, shift: Shift, order: Order): void {
  order.stage = 'carrying';
  setBoxState(player, 'carrying');
  sendOrder(player, shift, order);
}

export function deliverBox(player: PlayerMp, shift: Shift, order: Order): void {
  shift.deliveries += 1;
  shift.earnings += order.payment;
  setBoxState(player, 'delivered');
  player.notify(`Доставлено: +$${order.payment}. Всего: $${shift.earnings}`);

  assignOrder(player, shift);
}
