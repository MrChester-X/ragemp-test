import { DevProcs } from '../../shared/dev/events';

const SEAT_DELAY_MS = 200;
const spawnedVehicles = new Map<number, VehicleMp>();

function destroySpawnedVehicle(playerId: number): void {
  const vehicle = spawnedVehicles.get(playerId);
  spawnedVehicles.delete(playerId);

  if (vehicle && mp.vehicles.exists(vehicle)) {
    vehicle.destroy();
  }
}

async function spawnVehicle(player: PlayerMp, model: string): Promise<void> {
  const hash = mp.joaat(model);
  const isVehicle = await player.callProc<boolean>(DevProcs.IsVehicleModel, [hash]);

  if (!mp.players.exists(player)) return;

  if (!isVehicle) {
    player.outputChatBox(`Неизвестный транспорт: ${model}`);
    return;
  }

  destroySpawnedVehicle(player.id);

  const vehicle = mp.vehicles.new(hash, player.position, {
    heading: player.heading,
    dimension: player.dimension,
    numberPlate: 'DEV',
    engine: true,
  });
  spawnedVehicles.set(player.id, vehicle);

  setTimeout(() => {
    if (mp.players.exists(player) && mp.vehicles.exists(vehicle)) {
      player.putIntoVehicle(vehicle, 0);
    }
  }, SEAT_DELAY_MS);
}

mp.events.addCommand('veh', (player, _fullText, model?: string) => {
  if (!model) {
    player.outputChatBox('Использование: /veh <модель>, например /veh burrito3');
    return;
  }

  spawnVehicle(player, model.toLowerCase()).catch((error: unknown) => {
    console.error('[dev] Failed to spawn vehicle:', error);
    if (mp.players.exists(player)) player.outputChatBox('Не удалось создать транспорт');
  });
});

mp.events.add('playerQuit', (player) => {
  destroySpawnedVehicle(player.id);
});
