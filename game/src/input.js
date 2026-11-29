// Ember Clash — keyboard + mouse input.
// Tracks held keys, edge-triggered presses (so one tap = one jab), and the
// clickable menu buttons. The game never reads the keyboard anywhere else.

export const KEYS = {
  p1: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    block: 'KeyS',
    jab: 'KeyF',
    heavy: 'KeyG',
    special: 'KeyH',
  },
  p2: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    block: 'ArrowDown',
    jab: 'KeyK',
    heavy: 'KeyL',
    special: 'KeyO',
  },
};

export const REMATCH_KEY = 'KeyR';
export const MUTE_KEY = 'KeyM';

// Buttons the mouse can click. Each has a label, a rectangle (set by the
// renderer when it draws the menu) and an action name the game loop reads.
export const BUTTONS = {
  start: { id: 'start', label: 'START FIGHT', action: 'start', rect: null },
  rematch: { id: 'rematch', label: 'REMATCH  (R)', action: 'rematch', rect: null },
  menu: { id: 'menu', label: 'MAIN MENU', action: 'menu', rect: null },
  mute: { id: 'mute', label: 'SOUND: ON', action: 'mute', rect: null },
};

export function createInput() {
  const held = new Set();
  const pressed = new Set(); // edge-triggered: cleared once per frame
  const clicked = []; // {x, y} canvas clicks, consumed once per frame
  let anyKey = false;

  const onKeyDown = (event) => {
    if (event.repeat) return;
    held.add(event.code);
    pressed.add(event.code);
    anyKey = true;
    // Keep the page from scrolling on arrows / space while fighting.
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  };
  const onKeyUp = (event) => held.delete(event.code);
  const onMouseDown = (event) => {
    const rect = event.target.getBoundingClientRect();
    clicked.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };
  const onBlur = () => held.clear();

  return {
    attach(canvas) {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', onBlur);
      canvas.addEventListener('mousedown', onMouseDown);
    },
    isDown(code) {
      return held.has(code);
    },
    // True only on the frame the key went down.
    wasPressed(code) {
      return pressed.has(code);
    },
    // True if any key was tapped this frame (menu advance).
    anyPressed() {
      const hit = anyKey;
      return hit;
    },
    // Returns and clears this frame's clicks.
    takeClicks() {
      return clicked.splice(0, clicked.length);
    },
    // Button whose rectangle contains the point, or null.
    buttonAt(x, y) {
      for (const button of Object.values(BUTTONS)) {
        const r = button.rect;
        if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return button;
      }
      return null;
    },
    // Call at the end of every frame: edges live exactly one frame.
    endFrame() {
      pressed.clear();
      anyKey = false;
    },
  };
}
