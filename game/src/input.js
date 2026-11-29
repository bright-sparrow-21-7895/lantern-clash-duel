/**
 * input.js — one-keyboard, two-player input.
 *
 * Tracks the raw key set and turns it into a per-player control state:
 * left / right / jump / block / light / heavy. Attack keys are edge
 * triggered (a press fires once until the key is released), while movement
 * and block are held. Arrow keys and Space are prevented from scrolling
 * the page. Clicking or pressing Enter is handled by main.js.
 */

import { CONTROLS } from './config.js';

/** Build a fresh input tracker. */
export function createInput() {
  return {
    keys: new Set(),
    /** Edge-triggered presses consumed once by readPlayer. */
    pressed: new Set(),
  };
}

/** Keys the page should never scroll or otherwise handle by default. */
const HANDLED_KEYS = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyK', 'KeyL',
  'Enter', 'KeyR',
]);

/**
 * Attach keyboard listeners to the window. Returns a detach function.
 * `onTap` is called for any keydown (used to start from the title screen).
 */
export function attachKeyboard(input, onTap) {
  const down = (event) => {
    if (HANDLED_KEYS.has(event.code)) event.preventDefault();
    if (!event.repeat) input.pressed.add(event.code);
    input.keys.add(event.code);
    if (onTap) onTap(event.code);
  };
  const up = (event) => {
    input.keys.delete(event.code);
  };
  const blur = () => {
    input.keys.clear();
    input.pressed.clear();
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', blur);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
    window.removeEventListener('blur', blur);
  };
}

/**
 * Read one player's control state for this frame and consume the attack
 * presses, so holding F does not machine-gun light attacks.
 */
export function readPlayer(input, player) {
  const map = CONTROLS[player];
  const held = (code) => input.keys.has(code);
  const light = input.pressed.has(map.light);
  const heavy = input.pressed.has(map.heavy);
  const jump = input.pressed.has(map.jump);
  input.pressed.delete(map.light);
  input.pressed.delete(map.heavy);
  input.pressed.delete(map.jump);
  return {
    left: held(map.left),
    right: held(map.right),
    // Jump is edge-triggered like the attacks: holding the key must not
    // make the fighter hop again the moment they land.
    jump,
    block: held(map.block),
    light,
    heavy,
  };
}

/** True if the given key was pressed since the last read. */
export function wasPressed(input, code) {
  const hit = input.pressed.has(code);
  input.pressed.delete(code);
  return hit;
}

/** Discard any queued presses (used when changing screens). */
export function clearPresses(input) {
  input.pressed.clear();
}
