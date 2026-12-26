import { InteractionEvents } from '../../shared/interaction/events';

const KEY_E = 0x45;

let hint: string | null = null;

export function setInteractionHint(text: string | null): void {
  if (text === hint) return;
  hint = text;

  if (!hint) {
    mp.game.hud.clearHelp(true);
    return;
  }

  mp.game.hud.beginTextCommandDisplayHelp('STRING');
  mp.game.hud.addTextComponentSubstringPlayerName(hint);
  mp.game.hud.endTextCommandDisplayHelp(0, true, true, -1);
}

mp.events.add(InteractionEvents.SetHint, setInteractionHint);

mp.keys.bind(KEY_E, true, () => {
  if (!hint || mp.players.local.isTypingInTextChat || mp.gui.cursor.visible) return;

  mp.events.callRemote(InteractionEvents.Interact);
});
