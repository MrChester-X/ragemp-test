import type { SpawnPoint } from '../types';
import type { DeliveryPoint } from './types';

export const deliveryConfig = {
  workplace: {
    position: { x: 215.04, y: -806.16, z: 30.81 },
    radius: 1.5,
    vanWaitRadius: 100,
    blip: { name: 'Работа: доставка', sprite: 477, color: 5 },
    markerColor: [255, 200, 0, 120] satisfies RGBA,
  },
  van: {
    model: 'burrito3',
    numberPlate: 'DELIVERY',
    spawnClearance: 3,
    abandonTimeoutMs: 60_000,
  },
  vanSpawns: [
    { x: 207.43, y: -798.63, z: 30.8, heading: -112.54 },
    { x: 209.29, y: -793.67, z: 30.76, heading: -111.74 },
    { x: 211.17, y: -788.72, z: 30.73, heading: -111.1 },
    { x: 212.93, y: -783.64, z: 30.7, heading: -110.96 },
  ] satisfies SpawnPoint[],
  payment: { base: 100, perMeter: 0.5 },
  deliveryPoints: [
    {
      stop: { x: 293.66, y: -882.23, z: 28.94 },
      dropoff: { x: 300.95, y: -883.4, z: 29.27 },
    },
    {
      stop: { x: 131.1, y: -885.9, z: 30.41 },
      dropoff: { x: 119.71, y: -883.8, z: 31.12 },
    },
    {
      stop: { x: 152.25, y: -1030.44, z: 29.09 },
      dropoff: { x: 147.99, y: -1035.25, z: 29.34 },
    },
  ] satisfies DeliveryPoint[],
};
