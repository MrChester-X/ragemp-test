import { boxes } from './state';

const MOVEMENT_CONTROLS = [30, 31]; // left/right, forward/back
const DISABLED_CONTROLS = [
  21, // sprint
  22, // jump
  23, // enter vehicle
  24, // attack
  25, // aim
  36, // duck
  37, // weapon wheel
  44, // cover
  140, // melee light
  141, // melee heavy
  142, // melee alternate
];

mp.events.add('render', () => {
  const box = boxes.get(mp.players.local.remoteId);
  if (!box) return;

  const controls =
    box.phase === 'carrying' ? DISABLED_CONTROLS : [...DISABLED_CONTROLS, ...MOVEMENT_CONTROLS];
  controls.forEach((control) => mp.game.controls.disableControlAction(0, control, true));
});
