/** A menu, list or dialog that is open takes the Esc key itself. One that is closed but still in the page, as after a pick in a select, does not. */
export const popupOpen = (root: ParentNode = document) =>
  root.querySelector('[role="listbox"][data-open],[role="menu"][data-open],[role="dialog"][data-open],[role="listbox"][data-state="open"],[role="menu"][data-state="open"],[role="dialog"][data-state="open"]') !== null
