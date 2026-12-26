import {
  getAnimationDurationMs,
  loadAnimation,
  playAnimation,
  stopAnimation,
} from '../../utils/animation';
import { sleep } from '../../utils/wait-for';
import { CARRY_IDLE, playCarry, PUT_DOWN } from './animations';
import { attachBox, destroyObject, leaveOnGround } from './prop';
import { boxes, type CarriedBox, isActive } from './state';

const TAKE_DURATION_MS = 700;
const ATTACH_DELAY_MS = 250;
const MAX_PUT_DOWN_MS = 3500;
const RELEASE_AT = 0.45;

export function discardBox(player: PlayerMp): void {
  const box = boxes.get(player.remoteId);
  if (!box) return;

  boxes.delete(player.remoteId);
  destroyObject(box);
}

export async function takeBox(player: PlayerMp, isInstant: boolean): Promise<void> {
  if (boxes.get(player.remoteId)?.phase === 'putting-down') discardBox(player);
  if (boxes.has(player.remoteId)) return;

  const box: CarriedBox = { phase: 'taking', object: null, animation: CARRY_IDLE, playedAt: 0 };
  boxes.set(player.remoteId, box);

  await loadAnimation(CARRY_IDLE);
  if (!isActive(player, box, 'taking')) return;

  playCarry(player, box, CARRY_IDLE);
  if (!isInstant) await sleep(ATTACH_DELAY_MS);
  if (!isActive(player, box, 'taking')) return;

  void attachBox(player, box);
  if (!isInstant) await sleep(TAKE_DURATION_MS - ATTACH_DELAY_MS);
  if (isActive(player, box, 'taking')) box.phase = 'carrying';
}

export async function putBoxDown(player: PlayerMp): Promise<void> {
  const box = boxes.get(player.remoteId);
  if (!box || box.phase === 'putting-down') return;

  box.phase = 'putting-down';
  const canPlay = Boolean(box.object) && (await loadAnimation(PUT_DOWN));
  if (!isActive(player, box, 'putting-down')) return;

  if (canPlay) {
    const durationMs = Math.min(getAnimationDurationMs(PUT_DOWN), MAX_PUT_DOWN_MS);
    stopAnimation(player, box.animation);
    playAnimation(player, PUT_DOWN);
    await sleep(durationMs * RELEASE_AT);
    if (boxes.get(player.remoteId) !== box) return;

    leaveOnGround(box);
    await sleep(durationMs * (1 - RELEASE_AT));
  } else {
    stopAnimation(player, box.animation);
  }
  if (boxes.get(player.remoteId) === box) discardBox(player);
}

export function cancelBox(player: PlayerMp): void {
  const box = boxes.get(player.remoteId);
  if (!box || box.phase === 'putting-down') return;

  discardBox(player);
  stopAnimation(player, box.animation);
}
