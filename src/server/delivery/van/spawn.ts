import { DeliveryVariables } from '../../../shared/delivery/variables';
import type { SpawnPoint } from '../../types';
import { deliveryConfig } from '../config';

const { model, numberPlate, spawnClearance } = deliveryConfig.van;

function isSpawnFree({ x, y, z }: SpawnPoint): boolean {
  let isFree = true;
  mp.vehicles.forEachInRange(new mp.Vector3(x, y, z), spawnClearance, () => {
    isFree = false;
  });
  return isFree;
}

export function createVan(owner: PlayerMp): VehicleMp | null {
  const spawn = deliveryConfig.vanSpawns.find(isSpawnFree);
  if (!spawn) return null;

  const van = mp.vehicles.new(mp.joaat(model), new mp.Vector3(spawn.x, spawn.y, spawn.z), {
    heading: spawn.heading,
    numberPlate,
  });
  van.setVariable(DeliveryVariables.VanOwnerId, owner.id);

  return van;
}

export function destroyVan(van: VehicleMp): void {
  if (mp.vehicles.exists(van)) van.destroy();
}
