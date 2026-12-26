import './order/box';
import './dev';
import './van/events';
import { discardShift, endShift, isOnShift } from './shift/lifecycle';
import { updateWorkplaceHint } from './shift/workplace';

mp.events.addCommand('stopjob', (player) => {
  if (!isOnShift(player)) {
    player.notify('Вы не на смене');
    return;
  }

  endShift(player);
  updateWorkplaceHint(player);
});

mp.events.add('playerDeath', endShift);
mp.events.add('playerQuit', discardShift);
