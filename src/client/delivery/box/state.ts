import type { Animation } from '../../utils/animation';

export interface CarriedBox {
  phase: 'taking' | 'carrying' | 'putting-down';
  object: ObjectMp | null;
  animation: Animation;
  playedAt: number;
}

export const boxes = new Map<number, CarriedBox>();

export function isActive(player: PlayerMp, box: CarriedBox, phase: CarriedBox['phase']): boolean {
  return boxes.get(player.remoteId) === box && box.phase === phase && Boolean(player.handle);
}
