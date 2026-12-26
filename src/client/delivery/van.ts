import { DeliveryEvents } from '../../shared/delivery/events';
import { DeliveryVariables } from '../../shared/delivery/variables';
import type { Position } from '../../shared/types';

const VAN_BLIP_SPRITE = 67;
const VAN_BLIP_COLOR = 3;
const REAR_DOORS = [2, 3];
const DOORS_OPEN_MS = 2000;

let vanBlip: BlipMp | null = null;

mp.events.add(DeliveryEvents.SetVanBlip, (position: Position | null) => {
  vanBlip?.destroy();
  vanBlip = null;

  if (position) {
    vanBlip = mp.blips.new(VAN_BLIP_SPRITE, new mp.Vector3(position.x, position.y, position.z), {
      name: 'Ваш фургон',
      color: VAN_BLIP_COLOR,
    });
  }
});

function isVehicle(entity: EntityMp): entity is VehicleMp {
  return String(entity.type) === 'vehicle';
}

function getOwnerId(vehicle: VehicleMp): number | null {
  return vehicle.getVariable<number>(DeliveryVariables.VanOwnerId) ?? null;
}

export function openRearDoors(owner: PlayerMp): void {
  mp.vehicles.forEachInStreamRange((van) => {
    if (!van.handle || getOwnerId(van) !== owner.remoteId) return;

    REAR_DOORS.forEach((door) => van.setDoorOpen(door, false, false));
    setTimeout(() => {
      if (mp.vehicles.exists(van) && van.handle) {
        REAR_DOORS.forEach((door) => van.setDoorShut(door, false));
      }
    }, DOORS_OPEN_MS);
  });
}

function updateDoorLock(vehicle: VehicleMp): void {
  const ownerId = getOwnerId(vehicle);
  if (ownerId === null || !vehicle.handle) return;

  const player = mp.players.local;
  vehicle.setDoorsLockedForPlayer(player.handle as number, ownerId !== player.remoteId);
}

mp.events.add('entityStreamIn', (entity) => {
  if (isVehicle(entity)) updateDoorLock(entity);
});

mp.events.addDataHandler(DeliveryVariables.VanOwnerId, (entity) => {
  if (isVehicle(entity)) updateDoorLock(entity);
});
