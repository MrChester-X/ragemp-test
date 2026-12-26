import { DevEvents } from '../../shared/dev/events';

mp.events.addCommand('anim', (player, _fullText, dict?: string, name?: string, flags = '0') => {
  if (!dict || !name) {
    player.outputChatBox('Использование: /anim <словарь> <название> [флаги]');
    return;
  }

  player.call(DevEvents.PlayAnimation, [dict, name, Number(flags) || 0]);
});
