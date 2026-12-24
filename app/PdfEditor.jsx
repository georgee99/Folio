"use client";
import { signOut } from "next-auth/react";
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
        <button
          id="save"
          popoverTarget="downloads"
          aria-label="Download PDF options"
        >
          <i data-lucide="download"></i>
          <span id="saveLabel" aria-live="polite">
            Download PDF
          </span>
        </button>
        <div id="downloads" popover="auto">
          <button id="standardDownload">
            Download PDF<small>Flattened, image only</small>
          </button>
          <button id="ocrDownload">
            Download PDF with OCR
            <small>Search and copy English text · Slower</small>
          </button>
        </div>
        <button
          id="logout"
          title="Sign out"
          aria-label="Sign out"
          onClick={() => {
            if (confirm("Sign out of Folio? Unsaved edits will be lost."))
              signOut({ callbackUrl: "/login" });
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 4H4v16h6M10 12h11m-5-5 5 5-5 5" />
          </svg>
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
        <button id="sign" title="Add signature" disabled>
          <i data-lucide="signature" />
          Sign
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
        <button
          id="palette"
          popoverTarget="colours"
          title="Text and box colours"
          aria-label="Text and box colours"
        >
          <i data-lucide="palette" />
        </button>
        <div id="colours" popover="auto">
          <label>
            Text colour
            <input id="color" type="color" defaultValue="#18242e" />
          </label>
          <label>
            Box fill
            <input id="fill" type="color" defaultValue="#ffffff" />
          </label>
          <button id="match" disabled>
            <i data-lucide="pipette" />
            Match background
          </button>
          <div id="feedback" role="status"></div>
        </div>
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
      <div id="boxActions" role="group" aria-label="Selected text box">
        <button id="editText">Edit text</button>
        <button id="quickMatch">
          <i data-lucide="pipette" />
          Match background
        </button>
        <button id="doneBox">Done</button>
        <div id="boxStatus" role="status"></div>
      </div>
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
        <label className="zoomField">
          <input
            id="zoom"
            aria-label="Zoom percentage"
            title="Zoom (50–400%)"
            defaultValue="100"
            inputMode="numeric"
            enterKeyHint="done"
          />
          %
        </label>
        <button id="plus" title="Zoom in">
          <i data-lucide="plus"></i>
        </button>
        <button id="fit" title="Fit width">
          <i data-lucide="maximize"></i>
        </button>
      </footer>
      <dialog id="signatureDialog" aria-labelledby="signatureTitle">
        <h2 id="signatureTitle">Add signature</h2>
        <div className="sigTabs">
          <button id="byName">Type name</button>
          <button id="byHand">Draw</button>
        </div>
        <div id="typedSign">
          <input
            id="signName"
            aria-label="Your name"
            placeholder="Your name"
            autoComplete="off"
            maxLength={100}
          />
          <select id="signFont" aria-label="Signature style">
            <option>Allura</option>
            <option>Great Vibes</option>
            <option>Caveat</option>
          </select>
          <canvas
            id="signPreview"
            width="1440"
            height="420"
            aria-label="Signature preview"
          />
        </div>
        <div id="drawnSign" hidden>
          <canvas
            id="signPad"
            width="1440"
            height="600"
            aria-label="Draw your signature"
          />
          <div className="sigButtons">
            <button id="undoStroke">Undo stroke</button>
            <button id="clearSign">Clear</button>
          </div>
        </div>
        <p>Drag the signature into place and use the corner to resize it.</p>
        <div className="sigButtons">
          <button id="cancelSign">Cancel</button>
          <button id="addSign" disabled>
            Add signature
          </button>
        </div>
      </dialog>
    </>
  );
}
