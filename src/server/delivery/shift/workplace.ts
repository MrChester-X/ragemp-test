import { InteractionEvents } from '../../../shared/interaction/events';
import { deliveryConfig } from '../config';
import { endShift, isOnShift, startShift } from './lifecycle';
import { isNear } from '../zones';

const MARKER_CYLINDER = 1;
const { blip, markerColor, position, radius } = deliveryConfig.workplace;
const center = new mp.Vector3(position.x, position.y, position.z);

mp.markers.new(MARKER_CYLINDER, new mp.Vector3(center.x, center.y, center.z - 1), radius, {
  color: markerColor,
});
mp.blips.new(blip.sprite, center, { name: blip.name, color: blip.color, shortRange: true });

const colshape = mp.colshapes.newSphere(center.x, center.y, center.z, radius);

function showHint(player: PlayerMp): void {
  const action = isOnShift(player) ? 'Завершить' : 'Начать';
  player.call(InteractionEvents.SetHint, [`~INPUT_CONTEXT~ ${action} смену`]);
}

export function updateWorkplaceHint(player: PlayerMp): void {
  if (colshape.isPointWithin(player.position)) showHint(player);
}

mp.events.add('playerEnterColshape', (player, shape) => {
  if (shape === colshape) showHint(player);
});

mp.events.add('playerExitColshape', (player, shape) => {
  if (shape === colshape) player.call(InteractionEvents.SetHint, [null]);
});

mp.events.add(InteractionEvents.Interact, (player: PlayerMp) => {
  if (!isNear(player, center, radius)) return;

  if (player.vehicle) {
    player.notify('Сначала выйдите из транспорта');
    return;
  }

  if (isOnShift(player)) {
    endShift(player);
  } else {
    startShift(player);
  }
  showHint(player);
});
