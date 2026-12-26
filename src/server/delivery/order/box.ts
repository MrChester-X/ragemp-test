import { DeliveryZones } from '../../../shared/delivery/config';
import { InteractionEvents } from '../../../shared/interaction/events';
import type { Position } from '../../../shared/types';
import { deliverBox, takeBox } from './orders';
import { getShift } from '../shift/lifecycle';
import { isAtStop, isNear } from '../zones';

function getVanRear({ heading, position }: VehicleMp): Position {
  const radians = (heading * Math.PI) / 180;

  return {
    x: position.x + Math.sin(radians) * DeliveryZones.vanRearOffset,
    y: position.y - Math.cos(radians) * DeliveryZones.vanRearOffset,
    z: position.z,
  };
}

mp.events.add(InteractionEvents.Interact, (player: PlayerMp) => {
  const shift = getShift(player);
  if (!shift?.order || player.vehicle) return;

  const { order, van } = shift;

  if (order.stage === 'carrying') {
    if (isNear(player, order.point.dropoff, DeliveryZones.dropoffRadius)) {
      deliverBox(player, shift, order);
    }
    return;
  }

  if (isAtStop(van, order.point) && isNear(player, getVanRear(van), DeliveryZones.takeBoxRadius)) {
    takeBox(player, shift, order);
  }
});
