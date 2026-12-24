"use client";
import { useEffect } from "react";

// Gives every admin table cell a data-label taken from its column header, so the
// phone layout can show each row as a card of "Label  value" pairs. Cells that
// already carry a label, span several columns, or sit under an empty header
// (action columns) are left alone.
function labelTables(root) {
  for (const table of root.querySelectorAll(".ops-scroll table")) {
    const heads = [...(table.tHead?.rows[0]?.cells || [])].map((th) => th.textContent.trim());
    if (!heads.length) continue;
    for (const body of table.tBodies) {
      for (const row of body.rows) {
        let col = 0;
        for (const cell of row.cells) {
          if (cell.colSpan === 1 && !cell.hasAttribute("data-label") && heads[col]) {
            cell.setAttribute("data-label", heads[col]);
          }
          col += cell.colSpan;
        }
      }
    }
  }
}

export default function TableLabels() {
  useEffect(() => {
    const root = document.querySelector(".ops-main");
    if (!root) return undefined;
    let frame = 0;
    const run = () => {
      frame = 0;
      labelTables(root);
    };
    run();
    // childList only: setting attributes here never re-triggers the observer.
    const observer = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(run);
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
