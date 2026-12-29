// Everything on screen that is not the Bar Grid or the Keyboard View: the
// pattern list, the pattern's sheet, the chord strip and the commands.

import { PROGRESSIONS, keyLabel } from "../progression.js";

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const PULSE_NAMES = { "4/1": "à la noire", "8/3": "à la noire pointée", "8/1": "à la croche", "2/1": "à la blanche" };

export const pulseName = (pattern) =>
  PULSE_NAMES[`${pattern.meter.unit}/${pattern.meter.pulse ?? 1}`] ?? "au temps";

function handsSentence(pattern) {
  if (!pattern.right?.length) return "Main gauche seule, la droite reste libre pour la mélodie";
  if (!pattern.left?.length) return "Main droite seule";
  return "Deux mains";
}

/**
 * @param handlers {
 *   onPattern(id), onVariant(id), onPlay(), onStep(direction), onTempo(bpm), onTempoReset(),
 *   onToggle(name), onProgression(id), onTonic(pc) }
 */
export function createControls({ patterns, families, handlers }) {
  const list = $("pattern-list");
  const patternButtons = new Map();

  for (const family of families) {
    const members = patterns.filter((pattern) => pattern.family === family.id);
    if (!members.length) continue;
    const group = el("section", "family");
    group.append(el("h2", "family-name", family.name));
    for (const pattern of members) {
      const button = el("button", "pattern", pattern.name);
      button.type = "button";
      button.addEventListener("click", () => handlers.onPattern(pattern.id));
      patternButtons.set(pattern.id, button);
      group.append(button);
    }
    list.append(group);
  }

  const progression = $("progression");
  for (const item of PROGRESSIONS) progression.append(new Option(item.name, item.id));
  progression.addEventListener("change", () => handlers.onProgression(progression.value));

  const tonic = $("tonic");
  tonic.addEventListener("change", () => handlers.onTonic(Number(tonic.value)));

  $("play").addEventListener("click", () => handlers.onPlay());
  $("step-back").addEventListener("click", () => handlers.onStep(-1));
  $("step-forward").addEventListener("click", () => handlers.onStep(1));
  $("tempo").addEventListener("input", (event) => handlers.onTempo(Number(event.target.value)));
  $("tempo-reset").addEventListener("click", () => handlers.onTempoReset());
  for (const name of ["metronome", "beat", "close"]) {
    $(name).addEventListener("click", () => handlers.onToggle(name));
  }

  // The pattern's text is open where it stands beside the desk, folded where
  // it would take its height from the keyboard.
  const beside = window.matchMedia("(min-width: 1700px)");
  $("about").open = beside.matches;
  beside.addEventListener("change", () => { $("about").open = beside.matches; });

  document.addEventListener("keydown", (event) => {
    if (event.target.closest("select, input")) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // The space bar always means play or pause, even with a button focused.
    if (event.code === "Space") handlers.onPlay();
    else if (event.code === "ArrowRight") handlers.onStep(1);
    else if (event.code === "ArrowLeft") handlers.onStep(-1);
    else return;
    event.preventDefault();
  });

  const variants = $("variants");
  let variantsOf = null;
  let variantButtons = new Map();

  /** One button per Variant of the pattern; nothing to choose when it has one. */
  function syncVariants(pattern) {
    if (pattern.id !== variantsOf) {
      variantsOf = pattern.id;
      variantButtons = new Map();
      for (const variant of pattern.variants) {
        const button = el("button", "variant", variant.name);
        button.type = "button";
        button.addEventListener("click", () => handlers.onVariant(variant.id));
        variantButtons.set(variant.id, button);
      }
      variants.replaceChildren(...variantButtons.values());
      variants.hidden = pattern.variants.length < 2;
    }
    for (const [id, button] of variantButtons) {
      button.setAttribute("aria-pressed", String(id === pattern.variant.id));
    }
  }

  let tonicMode = null;

  /** Reflect the settings in the commands. */
  function sync(state, { mode, advisedTempo, pattern }) {
    for (const [id, button] of patternButtons) {
      button.setAttribute("aria-current", id === state.patternId ? "true" : "false");
    }
    syncVariants(pattern);
    progression.value = state.progressionId;
    if (mode !== tonicMode) {
      tonicMode = mode;
      tonic.replaceChildren();
      for (let pc = 0; pc < 12; pc++) {
        const label = keyLabel(pc, mode);
        tonic.append(new Option(`${label.fr} (${label.short})`, pc));
      }
    }
    tonic.value = String(state.tonic);
    for (const name of ["metronome", "beat", "close"]) {
      $(name).setAttribute("aria-pressed", String(Boolean(state[name])));
    }
    $("tempo").value = String(state.bpm);
    $("tempo-value").textContent = String(state.bpm);
    $("tempo-unit").textContent = pulseName(pattern);
    $("tempo-reset").hidden = state.bpm === advisedTempo;
    $("tempo-reset").textContent = `Revenir à ${advisedTempo}`;
  }

  let sheetId = null;

  /** Show a pattern's name, signature and text, in its current Variant. */
  function showPattern(pattern) {
    const id = `${pattern.id}/${pattern.variant.id}`;
    if (id === sheetId) return;
    sheetId = id;
    $("signature").replaceChildren(
      el("span", "", String(pattern.meter.beats)),
      el("span", "", String(pattern.meter.unit)),
    );
    $("signature").setAttribute("aria-label", `Mesure à ${pattern.meter.beats}/${pattern.meter.unit}`);
    $("pattern-name").textContent = pattern.name;
    const pedal = pattern.pedal ? "avec la pédale" : "sans pédale";
    $("pattern-about").textContent = pattern.about;
    $("pattern-tip").textContent = pattern.tip;
    $("pattern-facts").textContent =
      `${handsSentence(pattern)}, ${pedal}. Tempo conseillé : ${pattern.tempo} ${pulseName(pattern)}.`;
  }

  let stripKey = null;
  let chips = [];

  /** Show the Chord Progression, with the chord being played marked. */
  function showChords(chords, currentIndex) {
    const key = chords.map((chord) => chord.roman + chord.label.en).join("|");
    if (key !== stripKey) {
      stripKey = key;
      chips = chords.map((chord) => {
        const chip = el("li", "chord");
        chip.append(
          el("span", "chord-roman", chord.roman),
          el("span", "chord-fr", chord.label.fr),
          el("span", "chord-en", chord.label.en),
        );
        return chip;
      });
      $("chord-strip").replaceChildren(...chips);
      // A long Chord Progression, the twelve-bar blues, is laid out four bars to a line.
      $("chord-strip").classList.toggle("long", chords.length > 4);
    }
    chips.forEach((chip, i) => {
      if (i === currentIndex) chip.setAttribute("aria-current", "true");
      else chip.removeAttribute("aria-current");
    });
  }

  /** "idle" | "count-in" | "playing" */
  function setTransport(mode) {
    $("play").textContent = mode === "idle" ? "Lecture" : "Pause";
    $("play").dataset.mode = mode;
  }

  function setStatus(text) {
    $("status").textContent = text;
  }

  return { sync, showPattern, showChords, setTransport, setStatus };
}
