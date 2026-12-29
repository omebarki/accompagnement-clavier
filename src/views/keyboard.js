// Keyboard View: the keyboard seen from above, drawn in SVG.
//
// A key is either "ghost" (where the hand rests for the current chord) or
// "on" (sounding now), in the colour of the hand that plays it. The name of
// every marked key is written in the band above the felt, the black keys on
// an upper line and the white keys on a lower one: two keys a semitone apart
// are often marked together (a ninth beside a third, an Anticipation beside
// the chord it leaves) and their names would otherwise overlap.

import { KEYBOARD_HIGH, KEYBOARD_LOW } from "../theory.js";

const SVG = "http://www.w3.org/2000/svg";
const BLACK = new Set([1, 3, 6, 8, 10]);
const WHITE_W = 40;
const WHITE_H = 180;
const BLACK_W = 24;
const BLACK_H = 112;
const BAND = 80; // height of the name band
// Baselines of the French and English names, for a black and for a white key.
const NAME_LINES = { black: [18, 34], white: [56, 72] };
const FELT = 7;
const MIDDLE_C = 60;

function svg(tag, attributes = {}, parent = null) {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent?.append(node);
  return node;
}

export function createKeyboard(root, { low = KEYBOARD_LOW, high = KEYBOARD_HIGH } = {}) {
  const top = BAND + FELT;
  const whites = svg("g");
  const blacks = svg("g");
  const labels = svg("g", { class: "key-labels" });
  const keys = new Map();

  let whiteCount = 0;
  for (let pitch = low; pitch <= high; pitch++) {
    const black = BLACK.has(pitch % 12);
    const centre = black ? whiteCount * WHITE_W : whiteCount * WHITE_W + WHITE_W / 2;
    const rect = black
      ? svg("rect", { class: "key black", x: centre - BLACK_W / 2, y: top, width: BLACK_W, height: BLACK_H, rx: 3 }, blacks)
      : svg("rect", { class: "key white", x: centre - WHITE_W / 2 + 1, y: top, width: WHITE_W - 2, height: WHITE_H, rx: 4 }, whites);
    if (pitch === MIDDLE_C) {
      svg("circle", { class: "middle-c", cx: centre, cy: top + WHITE_H - 16, r: 4 }, whites);
    }
    const label = svg("g", { class: "key-label", transform: `translate(${centre} 0)` }, labels);
    const [frLine, enLine] = NAME_LINES[black ? "black" : "white"];
    const fr = svg("text", { class: "key-label-fr", y: frLine, "text-anchor": "middle" }, label);
    const en = svg("text", { class: "key-label-en", y: enLine, "text-anchor": "middle" }, label);
    keys.set(pitch, { rect, label, fr, en, state: "", hand: "", name: "" });
    if (!black) whiteCount++;
  }

  const width = whiteCount * WHITE_W;
  root.setAttribute("viewBox", `0 0 ${width} ${top + WHITE_H}`);
  root.replaceChildren(
    whites,
    blacks,
    svg("rect", { class: "felt", x: 0, y: BAND, width, height: FELT }),
    labels,
  );

  /**
   * Each map goes from a pitch to { hand, name: { fr, en } }.
   * @param ghost  the resting position of each hand
   * @param on     the keys sounding now
   */
  function update(ghost, on) {
    for (const [pitch, key] of keys) {
      const mark = on.get(pitch) ?? ghost.get(pitch);
      const hand = mark?.hand ?? "";
      const state = on.has(pitch) ? "on" : ghost.has(pitch) ? "ghost" : "";
      if (mark && mark.name.fr !== key.name) {
        key.name = mark.name.fr;
        key.fr.textContent = mark.name.fr;
        key.en.textContent = mark.name.en;
      }
      if (state === key.state && hand === key.hand) continue;
      key.state = state;
      key.hand = hand;
      for (const node of [key.rect, key.label]) {
        if (state) {
          node.dataset.state = state;
          node.dataset.hand = hand;
        } else {
          delete node.dataset.state;
          delete node.dataset.hand;
        }
      }
    }
  }

  return { update };
}
