import { DeliveryEvents } from '../../../shared/delivery/events';
import { DeliveryVariables } from '../../../shared/delivery/variables';
import { assignOrder } from '../order/orders';
import { updateAbandonTimer } from '../shift/abandonment';
import { endShift, getShift, isOwnVan } from '../shift/lifecycle';
import { updateWorkplaceHint } from '../shift/workplace';

function getOwnerId(vehicle: VehicleMp): number | null {
  return vehicle.getVariable<number | null | undefined>(DeliveryVariables.VanOwnerId) ?? null;
}

mp.events.add('playerEnterVehicle', (player, vehicle) => {
  if (getOwnerId(vehicle) === null) return;

  const shift = getShift(player);
  if (!shift || !isOwnVan(player, vehicle)) {
    player.removeFromVehicle();
    player.notify('Это фургон другого водителя');
    return;
  }

  if (shift.order?.stage === 'carrying') {
    player.removeFromVehicle();
    player.notify('Сначала сдайте коробку');
    return;
  }

  shift.isInVan = true;
  shift.previousPoint = null;
  player.call(DeliveryEvents.SetVanBlip, [null]);
  if (!shift.order) assignOrder(player, shift);
  updateAbandonTimer(player, shift);
});

mp.events.add('playerExitVehicle', (player, vehicle) => {
  const shift = getShift(player);
  if (!shift || !isOwnVan(player, vehicle)) return;

  shift.isInVan = false;
  player.call(DeliveryEvents.SetVanBlip, [vehicle.position]);
  updateAbandonTimer(player, shift);
});

mp.events.add('vehicleDeath', (vehicle) => {
  const ownerId = getOwnerId(vehicle);
  if (ownerId === null) return;

  const owner = mp.players.at(ownerId);
  if (!owner || !isOwnVan(owner, vehicle)) return;

  owner.notify('Ваш фургон уничтожен');
  endShift(owner);
  updateWorkplaceHint(owner);
});
