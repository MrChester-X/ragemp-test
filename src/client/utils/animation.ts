import { waitFor } from './wait-for';

export interface Animation {
  dict: string;
  name: string;
  flags: number;
  blendSpeed: number;
}

export async function loadAnimation({ dict }: Animation): Promise<boolean> {
  if (!mp.game.streaming.doesAnimDictExist(dict)) return false;

  mp.game.streaming.requestAnimDict(dict);
  return waitFor(() => mp.game.streaming.hasAnimDictLoaded(dict));
}

export function playAnimation(
  player: PlayerMp,
  { blendSpeed, dict, flags, name }: Animation,
): void {
  player.taskPlayAnim(dict, name, blendSpeed, -blendSpeed, -1, flags, 0, false, false, false);
}

export function isAnimationPlaying(player: PlayerMp, { dict, name }: Animation): boolean {
  return player.isPlayingAnim(dict, name, 3);
}

export function stopAnimation(player: PlayerMp, { dict, name }: Animation): void {
  player.stopAnimTask(dict, name, -4);
}

export function getAnimationDurationMs({ dict, name }: Animation): number {
  return mp.game.entity.getAnimDuration(dict, name) * 1000;
}
