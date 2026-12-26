import './controls';
import type { BoxState } from '../../../shared/delivery/types';
import { DeliveryVariables } from '../../../shared/delivery/variables';
import { openRearDoors } from '../van';
import { cancelBox, discardBox, putBoxDown, takeBox } from './actions';
import { updateCarry } from './animations';
import { boxes } from './state';

function getBoxState(player: PlayerMp): BoxState {
  return player.getVariable<BoxState>(DeliveryVariables.BoxState) ?? null;
}

function isPlayer(entity: EntityMp): entity is PlayerMp {
  return String(entity.type) === 'player';
}

mp.events.addDataHandler(DeliveryVariables.BoxState, (entity) => {
  if (!isPlayer(entity) || !entity.handle) return;

  switch (getBoxState(entity)) {
    case 'carrying':
      openRearDoors(entity);
      void takeBox(entity, false);
      break;
    case 'delivered':
      void putBoxDown(entity);
      break;
    default:
      cancelBox(entity);
  }
});

mp.events.add('entityStreamIn', (entity) => {
  if (isPlayer(entity) && getBoxState(entity) === 'carrying') void takeBox(entity, true);
});

mp.events.add('entityStreamOut', (entity) => {
  if (isPlayer(entity)) discardBox(entity);
});

mp.events.add('playerQuit', discardBox);

mp.events.add('render', () => {
  boxes.forEach((box, remoteId) => {
    const player = mp.players.atRemoteId(remoteId);
    if (!player?.handle) return;

    if (box.phase === 'carrying' && !player.isRagdoll()) updateCarry(player, box);
  });
});
