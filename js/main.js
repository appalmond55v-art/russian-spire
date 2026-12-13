// Application Entry Point + Service Worker Registration

import { GameEngine } from './game.js';
import { UIController } from './ui.js';

let ui = null;

const game = new GameEngine({
  onRender: (state) => ui && ui.render(state),
  onFloatFx: (text, kind) => ui && ui.showFloatFx(text, kind),
  onArenaAnim: (kind) => ui && ui.triggerArenaAnim(kind),
  onRelicFlash: (relicId) => ui && ui.flashRelic(relicId),
});

ui = new UIController(game);
ui.render(game.state);

// Register Service Worker for offline PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure on file:// protocol
    });
  });
}
