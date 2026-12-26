import './dev';

mp.events.add('playerReady', () => {
  mp.gui.chat.push('playerReady');
});

export {};
