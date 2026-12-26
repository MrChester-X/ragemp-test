import { spawnConfig } from './config';

const respawnTimers = new Map<number, NodeJS.Timeout>();

function clearRespawnTimer(playerId: number): void {
  clearTimeout(respawnTimers.get(playerId));
  respawnTimers.delete(playerId);
}

function spawnPlayer(player: PlayerMp): void {
  const { x, y, z, heading } = spawnConfig.point;

  player.spawn(new mp.Vector3(x, y, z));
  player.heading = heading;
  player.health = 100;
}

mp.events.add('playerReady', spawnPlayer);

mp.events.add('playerDeath', (player) => {
  const { id } = player;

  clearRespawnTimer(id);
  respawnTimers.set(
    id,
    setTimeout(() => {
      respawnTimers.delete(id);
      if (mp.players.exists(player)) spawnPlayer(player);
    }, spawnConfig.respawnDelayMs),
  );
});

mp.events.add('playerQuit', (player) => {
  clearRespawnTimer(player.id);
});
