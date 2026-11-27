/** A text field, select or editable element, where keys are for typing and not for playing */
export function isTypingTarget(t: EventTarget | null) {
  return t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
}

/** Where the keyboard shortcuts switch is kept between visits: "off", or nothing for on */
export const SHORTCUTS_KEY = "manus.shortcuts";

/**
  Whether the single keys play and work the console. The guide's switch turns them off for screen reader, switch
  and speech-input users, whose keys and words would otherwise play notes or clear the tape (WCAG 2.1.4); Escape
  still closes a dialog. The switch writes it on the page's root, where the keycaps read it too
*/
export function shortcutsOn() {
  return document.documentElement.dataset.shortcuts !== "off";
}

/** A dialog is open over the console, so its keys are its own and nothing plays behind it */
export function modalOpen() {
  return document.querySelector('[role="dialog"][aria-modal="true"]') !== null;
}

/*
  How the focus got where it is: Tab since the last press of a pointer, or not. The browser's own :focus-visible
  can't say, because any key pressed after a click makes the clicked button match it
*/
let tabbed = false;

/** Follows Tab and the pointer from here on, until the returned call stops it */
export function followFocusModality() {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Tab") tabbed = true;
  };
  const onPointer = () => {
    tabbed = false;
  };
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("pointerdown", onPointer, true);
  return () => {
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("pointerdown", onPointer, true);
  };
}

/**
  Space on a button or link reached with Tab presses it, as it does on any page. A button that has the focus from a
  click or a tap leaves Space to the drone, so playing with the mouse and the keys together works as before
*/
export function pressesFocusedControl(e: KeyboardEvent) {
  const t = e.target;
  return (
    tabbed &&
    e.code === "Space" &&
    t instanceof HTMLElement &&
    t.matches("button, a[href], [role='button'], [role='tab'], [role='slider']")
  );
}
