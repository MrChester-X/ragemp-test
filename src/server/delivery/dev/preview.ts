import type { Position } from '../../../shared/types';
import { deliveryConfig } from '../config';
import { spawnConfig } from '../../spawn/config';

const MARKER_CYLINDER = 1;
const BLIP_SPRITE = 1;
const VAN_COLOR = 3;
const DELIVERY_COLOR = 5;
const PLAYER_SPAWN_COLOR = 2;

type PreviewEntity = VehicleMp | MarkerMp | BlipMp;

let preview: PreviewEntity[] = [];

function toVector({ x, y, z }: Position): Vector3 {
  return new mp.Vector3(x, y, z);
}

function createBlip(position: Position, name: string, color: number): BlipMp {
  return mp.blips.new(BLIP_SPRITE, toVector(position), { name, color });
}

function createMarker({ x, y, z }: Position, diameter: number, color: RGBA): MarkerMp {
  return mp.markers.new(MARKER_CYLINDER, new mp.Vector3(x, y, z - 1), diameter, { color });
}

function createPreview(): PreviewEntity[] {
  const { deliveryPoints, van, vanSpawns } = deliveryConfig;

  return [
    ...vanSpawns.flatMap((spawn, index) => [
      mp.vehicles.new(mp.joaat(van.model), toVector(spawn), {
        heading: spawn.heading,
        numberPlate: `DEV ${index + 1}`,
      }),
      createBlip(spawn, `Парковка фургона ${index + 1}`, VAN_COLOR),
    ]),
    ...deliveryPoints.flatMap(({ stop, dropoff }, index) => [
      createMarker(stop, 1, [0, 120, 255, 120]),
      createBlip(stop, `Зона разгрузки ${index + 1}`, VAN_COLOR),
      createMarker(dropoff, 1, [255, 200, 0, 120]),
      createBlip(dropoff, `Точка сдачи ${index + 1}`, DELIVERY_COLOR),
    ]),
    createMarker(spawnConfig.point, 1, [0, 200, 80, 120]),
    createBlip(spawnConfig.point, 'Спавн игрока', PLAYER_SPAWN_COLOR),
  ];
}

mp.events.addCommand('preview', (player) => {
  const isVisible = preview.length > 0;

  if (isVisible) {
    preview.forEach((entity) => entity.destroy());
    preview = [];
  } else {
    preview = createPreview();
  }

  player.outputChatBox(`Предпросмотр ${isVisible ? 'выключен' : 'включён'}`);
});
