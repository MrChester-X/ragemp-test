import { type Animation, isAnimationPlaying, playAnimation } from '../../utils/animation';
import type { CarriedBox } from './state';

const REPLAY_DELAY_MS = 500;
const WALK_SPEED = 0.3;

export const CARRY_IDLE: Animation = {
  dict: 'anim@heists@box_carry@',
  name: 'idle',
  flags: 49, // loop + upper body + player control
  blendSpeed: 3,
};

const CARRY_WALK: Animation = { ...CARRY_IDLE, name: 'walk' };

export const PUT_DOWN: Animation = {
  dict: 'anim@mp_fireworks',
  name: 'place_firework_3_box',
  flags: 0,
  blendSpeed: 4,
};

export function playCarry(player: PlayerMp, box: CarriedBox, animation: Animation): void {
  box.animation = animation;
  box.playedAt = Date.now();
  playAnimation(player, animation);
}

export function updateCarry(player: PlayerMp, box: CarriedBox): void {
  const animation = player.getSpeed() > WALK_SPEED ? CARRY_WALK : CARRY_IDLE;
  const isInterrupted =
    Date.now() - box.playedAt > REPLAY_DELAY_MS && !isAnimationPlaying(player, box.animation);

  if (animation !== box.animation || isInterrupted) playCarry(player, box, animation);
}
