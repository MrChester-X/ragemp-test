import { DeliveryZones } from '../../shared/delivery/config';
import { DeliveryEvents } from '../../shared/delivery/events';
import type { OrderView } from '../../shared/delivery/types';
import type { Position } from '../../shared/types';
import { isWithinRadius2d } from '../../shared/utils/distance';
import { setInteractionHint } from '../interaction';

const HINT_INTERVAL_MS = 200;
const BLIP_SPRITE = 1;
const COLOR = 5;
const MARKER_CYLINDER = 1;
const STOP_ZONE_HEIGHT = 1.5;

let order: OrderView | null = null;
let blip: BlipMp | null = null;
let dropoffMarker: MarkerMp | null = null;
let isHintShown = false;
let hintInterval: number | null = null;

function toVector({ x, y, z }: Position): Vector3 {
  return new mp.Vector3(x, y, z);
}

function clearPoint(): void {
  blip?.destroy();
  dropoffMarker?.destroy();
  blip = null;
  dropoffMarker = null;
}

function showStop({ stop }: OrderView): void {
  blip = mp.blips.new(BLIP_SPRITE, toVector(stop), { name: 'Зона разгрузки', color: COLOR });
  blip.setRoute(true);
  blip.setRouteColour(COLOR);
}

function showDropoff({ dropoff }: OrderView): void {
  const { x, y, z } = dropoff;

  blip = mp.blips.new(BLIP_SPRITE, toVector(dropoff), { name: 'Точка сдачи', color: COLOR });
  dropoffMarker = mp.markers.new(MARKER_CYLINDER, new mp.Vector3(x, y, z - 1), 1, {
    color: [255, 200, 0, 120],
  });
}

function faceVan({ vanId }: OrderView): void {
  const van = mp.vehicles.atRemoteId(vanId);
  if (van?.handle) mp.players.local.setHeading(van.getHeading());
}

function drawStopZone({ x, y, z }: Position): void {
  const diameter = DeliveryZones.stopRadius * 2;

  // prettier-ignore
  mp.game.graphics.drawMarker(
    MARKER_CYLINDER,
    x, y, z - 1,
    0, 0, 0,
    0, 0, 0,
    diameter, diameter, STOP_ZONE_HEIGHT,
    255, 200, 0, 80,
    false, false, 2, false, null, null, false,
  );
}

mp.events.add('render', () => {
  if (order?.stage === 'pickup') drawStopZone(order.stop);
});

function canTakeBox({ stop, vanId }: OrderView): boolean {
  const van = mp.vehicles.atRemoteId(vanId);
  if (!van?.handle || !isWithinRadius2d(van.position, stop, DeliveryZones.stopRadius)) return false;

  const rear = van.getOffsetFromInWorldCoords(0, -DeliveryZones.vanRearOffset, 0);
  return isWithinRadius2d(mp.players.local.position, rear, DeliveryZones.takeBoxRadius);
}

function getHint(): string | null {
  if (!order || mp.players.local.isInAnyVehicle(false)) return null;

  if (order.stage === 'carrying') {
    const isAtDropoff = isWithinRadius2d(
      mp.players.local.position,
      order.dropoff,
      DeliveryZones.dropoffRadius,
    );
    return isAtDropoff ? '~INPUT_CONTEXT~ Сдать коробку' : null;
  }

  return canTakeBox(order) ? '~INPUT_CONTEXT~ Взять коробку' : null;
}

function updateHint(): void {
  const hint = getHint();
  if (!hint && !isHintShown) return;

  isHintShown = Boolean(hint);
  setInteractionHint(hint);
}

function toggleHintUpdates(isActive: boolean): void {
  if (isActive === (hintInterval !== null)) return;

  if (hintInterval !== null) clearInterval(hintInterval);
  hintInterval = isActive ? setInterval(updateHint, HINT_INTERVAL_MS) : null;
}

mp.events.add(DeliveryEvents.SetOrder, (next: OrderView | null) => {
  clearPoint();
  order = next;

  if (order?.stage === 'pickup') showStop(order);
  if (order?.stage === 'carrying') {
    faceVan(order);
    showDropoff(order);
  }

  updateHint();
  toggleHintUpdates(order !== null);
});
