import { DevEvents, DevProcs } from '../../shared/dev/events';
import { loadAnimation, playAnimation } from '../utils/animation';

mp.events.addProc(
  DevProcs.IsVehicleModel,
  (hash: number) =>
    mp.game.streaming.isModelInCdimage(hash) && mp.game.streaming.isModelAVehicle(hash),
);

mp.events.add(DevEvents.PlayAnimation, (dict: string, name: string, flags: number) => {
  const animation = { dict, name, flags, blendSpeed: 4 };

  void loadAnimation(animation).then((isLoaded) => {
    if (isLoaded) playAnimation(mp.players.local, animation);
    mp.gui.chat.push(isLoaded ? `Анимация: ${name}` : `Неизвестный словарь анимаций: ${dict}`);
  });
});
