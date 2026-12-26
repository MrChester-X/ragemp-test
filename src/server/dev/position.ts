mp.events.addCommand('pos', (player) => {
  const { position, heading } = player.vehicle ?? player;
  const [x, y, z, angle] = [position.x, position.y, position.z, heading].map((n) => n.toFixed(2));
  const line = `{ x: ${x}, y: ${y}, z: ${z}, heading: ${angle} }`;

  player.outputChatBox(line);
  console.log(`[pos] ${line}`);
});

export {};
