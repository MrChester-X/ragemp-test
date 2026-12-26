import './delivery';
import './dev';
import './spawn';

mp.events.add('packagesLoaded', () => {
  console.log('[server] Server started');
});

mp.events.add('playerReady', (player) => {
  console.log(`[server] ${player.name} joined`);
});
