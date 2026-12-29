// Bar Grid: the pattern unrolled over its bars, one lane per hand, one row
// per Chord Role, above the spoken count. A cursor shows the position.

import { parseRole, roleInterval } from "../theory.js";

const ROLE_NAMES = {
  root: "fondamentale",
  third: "tierce",
  fourth: "quarte",
  fifth: "quinte",
  sixth: "sixte",
  seventh: "septième",
  octave: "octave",
  ninth: "neuvième",
};
// An Approach Note is no Chord Role: it has a row of its own, under the root.
const APPROACH = "approach";
const HAND_NAMES = { left: "Main gauche", right: "Main droite" };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function roleLabel(role) {
  if (role === APPROACH) return "approche";
  const { name, shift } = parseRole(role);
  if (!shift) return ROLE_NAMES[name];
  return `${ROLE_NAMES[name]} ${(shift > 0 ? "↑" : "↓").repeat(Math.abs(shift))}`;
}

/** Height of a role, to stack the rows like the notes on the keyboard. */
function roleHeight(role) {
  if (role === APPROACH) return -1;
  const { name, shift } = parseRole(role);
  return roleInterval(name, "maj") + 12 * shift;
}

const percent = (value, total) => `${(value / total) * 100}%`;

export function createBarGrid(root, { onMute }) {
  let shownKey = null;
  let muted = { left: false, right: false };
  const lanes = new Map();
  let total = 1;
  let notes = [];
  let slots = [];
  let cursor = null;

  /**
   * @param view { key, total, perBar, pulse, notes, slots, spoken }
   *   notes: [{ hand, at, dur, role, accent, anticipated }] with `at` counted
   *   from the start of the grid, in units as they are played.
   */
  function show(view) {
    if (view.key === shownKey) return;
    shownKey = view.key;
    total = view.total;
    notes = [];
    slots = [];
    root.replaceChildren();
    let rowCount = 0;

    for (const hand of ["right", "left"]) {
      const handNotes = view.notes.filter((note) => note.hand === hand);
      const lane = el("div", "lane");
      lane.dataset.hand = hand;
      const name = el("p", "lane-name", HAND_NAMES[hand]);
      lane.append(name);
      lanes.set(hand, { lane, mute: null });

      if (!handNotes.length) {
        name.append(el("span", "lane-free", "libre pour la mélodie"));
        const row = el("div", "row");
        row.append(el("span", "role"), el("div", "track"));
        lane.append(row);
        root.append(lane);
        rowCount++;
        continue;
      }

      const mute = el("button", "mute");
      mute.type = "button";
      mute.addEventListener("click", () => onMute(hand));
      name.append(mute);
      lanes.get(hand).mute = mute;

      const roles = [...new Set(handNotes.map((note) => note.role))]
        .sort((a, b) => roleHeight(b) - roleHeight(a));
      rowCount += roles.length;
      const tracks = new Map();
      for (const role of roles) {
        const row = el("div", "row");
        const track = el("div", "track");
        row.append(el("span", "role", roleLabel(role)), track);
        tracks.set(role, track);
        lane.append(row);
      }
      for (const note of handNotes) {
        const block = el("i", "note");
        block.dataset.accent = note.accent;
        // An Anticipation is drawn hatched: it already belongs to the next chord.
        if (note.anticipated) block.dataset.anticipated = "";
        block.style.left = percent(note.at, total);
        block.style.width = `calc(${percent(note.dur, total)} - 3px)`;
        tracks.get(note.role).append(block);
        notes.push({ block, start: note.at, end: note.at + note.dur, on: false });
      }
      root.append(lane);
    }

    const count = el("div", "count");
    for (const slot of view.slots) {
      const label = el("span", slot.onUnit ? "slot on-unit" : "slot", slot.label);
      label.style.left = percent(slot.at, total);
      count.append(label);
      slots.push({ node: label, at: slot.at, current: false });
    }
    root.append(count);

    if (view.spoken) {
      const spoken = el("div", "spoken");
      view.slots.forEach((slot, i) => {
        const word = view.spoken[i % view.spoken.length];
        if (!word) return;
        const label = el("span", "word", word);
        label.dataset.stroke = word.toLowerCase();
        // A stroke written without a capital is a light one.
        if (word === word.toLowerCase()) label.dataset.light = "";
        label.style.left = percent(slot.at, total);
        spoken.append(label);
      });
      root.append(spoken);
    }

    const overlay = el("div", "overlay");
    for (let unit = 0; unit <= total; unit++) {
      const line = el("i", "beatline");
      if (unit % view.perBar === 0) line.classList.add("barline");
      else if (unit % view.pulse === 0) line.classList.add("pulse");
      line.style.left = percent(unit, total);
      overlay.append(line);
    }
    cursor = el("i", "cursor");
    cursor.hidden = true;
    overlay.append(cursor);
    root.append(overlay);
    // The stylesheet lets the rows shrink, and needs their number for that.
    root.style.setProperty("--rows", rowCount);
    applyMuted();
  }

  function applyMuted() {
    for (const [hand, { lane, mute }] of lanes) {
      lane.classList.toggle("muted", muted[hand]);
      if (!mute) continue;
      mute.textContent = muted[hand] ? "Coupée" : "Couper";
      mute.setAttribute("aria-pressed", String(muted[hand]));
      mute.setAttribute("aria-label", `Couper la ${HAND_NAMES[hand].toLowerCase()}`);
    }
  }

  /**
   * Move the cursor to a position (in units from the start of the grid), or
   * hide it with null. During the count-in the notes stay unlit.
   */
  function setCursor(unit, { countIn = false } = {}) {
    if (!cursor) return;
    cursor.hidden = unit === null;
    cursor.classList.toggle("count-in", countIn);
    if (unit !== null) cursor.style.left = percent(unit, total);
    for (const note of notes) {
      const on = unit !== null && !countIn && unit >= note.start - 1e-6 && unit < note.end - 1e-6;
      if (on !== note.on) {
        note.on = on;
        note.block.classList.toggle("on", on);
      }
    }
    let current = null;
    if (unit !== null) {
      for (const slot of slots) if (slot.at <= unit + 1e-6) current = slot;
    }
    for (const slot of slots) {
      const isCurrent = slot === current;
      if (isCurrent !== slot.current) {
        slot.current = isCurrent;
        slot.node.classList.toggle("current", isCurrent);
      }
    }
  }

  /** Mark the hands that are switched off: { left, right }. */
  function setMuted(next) {
    muted = { ...next };
    applyMuted();
  }

  return { show, setCursor, setMuted };
}
