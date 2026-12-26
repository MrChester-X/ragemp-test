import { DeliveryEvents } from '../../shared/delivery/events';

const FONT = 0;

let deadline: number | null = null;

function drawLine(text: string, y: number, scale: number, color: RGBA): void {
  mp.game.graphics.drawText(text, [0.5, y], {
    font: FONT,
    color,
    scale: [scale, scale],
    outline: true,
  });
}

mp.events.add(DeliveryEvents.SetAbandonTimer, (remainingMs: number | null) => {
  deadline = remainingMs === null ? null : Date.now() + remainingMs;
});

mp.events.add('render', () => {
  if (deadline === null) return;

  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  drawLine('До удаления фургона', 0.85, 0.28, [255, 255, 255, 200]);
  drawLine(`${seconds} сек.`, 0.87, 0.5, [255, 80, 80, 255]);
});
