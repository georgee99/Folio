"use client";
import { useEffect } from "react";
export default function Editor() {
  useEffect(() => {
    let disposed = false,
      cleanup;
    import("./editor").then(({ mount }) => {
      if (!disposed) cleanup = mount();
    });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);
  return (
    <>
      <header>
        <strong>
          <svg width="34" height="36" viewBox="0 0 34 36">
            <path fill="#87d9c4" d="M1 8L21 2V28L1 34Z" />
            <path fill="#087968" d="M9 2H32V10H18V15H29V23H18V34H9Z" />
          </svg>
          Folio
        </strong>
        <span id="doc">
          <i data-lucide="file-text"></i>
          <span id="name"></span>
        </span>
        <button id="open">
          <i data-lucide="folder-open"></i>Open PDF
        </button>
        <input hidden id="file" type="file" accept="application/pdf" />
        <button id="save">
          <i data-lucide="download"></i>Download PDF
        </button>
      </header>
      <nav>
        <button id="select" title="Select and move">
          <i data-lucide="mouse-pointer-2"></i>
          <i data-lucide="hand"></i>
          <span className="compact">Pan</span>
        </button>
        <button id="draw" className="active">
          <i data-lucide="square-dashed-mouse-pointer"></i>Text box
        </button>
        <hr />
        <select id="font" title="Font">
          <option>Arial</option>
          <option value="Times New Roman">Times</option>
          <option>Courier</option>
        </select>
        <input
          id="size"
          type="number"
          min="5"
          max="200"
          defaultValue="14"
          title="Font size in points"
        />
        <button id="bold" title="Bold">
          <i data-lucide="bold"></i>
        </button>
        <button id="italic" title="Italic">
          <i data-lucide="italic"></i>
        </button>
        <input
          id="color"
          type="color"
          defaultValue="#18242e"
          title="Text color"
        />
        <hr />
        <button id="undo" title="Undo">
          <i data-lucide="undo-2"></i>
        </button>
        <button id="redo" title="Redo">
          <i data-lucide="redo-2"></i>
        </button>
        <button id="trash" title="Delete box">
          <i data-lucide="trash-2"></i>
        </button>
      </nav>
      <div id="views" role="group" aria-label="Document view">
        <button id="original" aria-pressed="false">
          <i data-lucide="lock-keyhole" />
          Original
        </button>
        <button id="edited" aria-pressed="true">
          <i data-lucide="pencil-line" />
          Edited
        </button>
      </div>
      <main>
        <section>
          <h3>
            <i data-lucide="lock-keyhole"></i>Original
          </h3>
          <article>
            <div>
              <canvas></canvas>
            </div>
          </article>
        </section>
        <section>
          <h3>
            <i data-lucide="pencil-line"></i>Edited
          </h3>
          <article>
            <div id="paper">
              <canvas></canvas>
            </div>
          </article>
        </section>
      </main>
      <footer>
        <button id="prev" title="Previous page">
          <i data-lucide="chevron-left"></i>
        </button>
        <span id="page"></span>
        <button id="next" title="Next page">
          <i data-lucide="chevron-right"></i>
        </button>
        <hr />
        <button id="minus" title="Zoom out">
          <i data-lucide="minus"></i>
        </button>
        <span id="zoom"></span>
        <button id="plus" title="Zoom in">
          <i data-lucide="plus"></i>
        </button>
        <button id="fit" title="Fit width">
          <i data-lucide="maximize"></i>
        </button>
      </footer>
    </>
  );
}
