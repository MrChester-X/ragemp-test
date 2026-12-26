import './delivery';
import './dev';
import './interaction';

mp.events.add('playerReady', () => {
  mp.gui.chat.push('Добро пожаловать!');
});
