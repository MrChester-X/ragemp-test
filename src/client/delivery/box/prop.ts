import { waitFor } from '../../utils/wait-for';
import type { CarriedBox } from './state';

const PLACED_BOX_LIFETIME_MS = 1500;
const BOX_MODEL = 'hei_prop_heist_box';
const HAND_BONE = 60309;
const BOX_OFFSET = { x: 0.025, y: 0.08, z: 0.255 };
const BOX_ROTATION = { x: -145, y: 290, z: 0 };

export async function attachBox(player: PlayerMp, box: CarriedBox): Promise<void> {
  const object = mp.objects.new(mp.game.joaat(BOX_MODEL), player.position);
  box.object = object;

  const isReady = await waitFor(() => box.object !== object || Boolean(object.handle));
  if (!isReady || box.object !== object || !player.handle) return;

  object.setCollision(false, false);
  object.attachTo(
    player.handle as number,
    player.getBoneIndex(HAND_BONE),
    BOX_OFFSET.x,
    BOX_OFFSET.y,
    BOX_OFFSET.z,
    BOX_ROTATION.x,
    BOX_ROTATION.y,
    BOX_ROTATION.z,
    true,
    true,
    false,
    true,
    1,
    true,
  );
}

export function destroyObject(box: CarriedBox): void {
  box.object?.destroy();
  box.object = null;
}

export function leaveOnGround(box: CarriedBox): void {
  const { object } = box;
  if (!object) return;

  box.object = null;
  object.detach(false, false);
  object.placeOnGroundProperly();
  object.freezePosition(true);
  setTimeout(() => object.destroy(), PLACED_BOX_LIFETIME_MS);
}
