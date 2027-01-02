/* Vertical stack: after a cut, they go back to the stack. A back cutter clears to the middle of the back group, and the front two swap. */
export function rotateStack(rep, i) {
  const s = rep.slots, k = s.indexOf(i); if (k < 0 || s.length < 4) return;
  if (k >= 2) { s.splice(k, 1); s.splice(2, 0, i) } else { const j = 1 - k; [s[k], s[j]] = [s[j], s[k]] }
  s.forEach((j, m) => { [rep.o[j].hx, rep.o[j].hy] = rep.slotPos[m] });
}
