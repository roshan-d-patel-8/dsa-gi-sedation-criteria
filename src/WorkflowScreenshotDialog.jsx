import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function WorkflowScreenshotDialog({ image, onClose }) {
  const dialogRef = useRef(null);
  const [actualSize, setActualSize] = useState(false);
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (image.trigger?.isConnected) image.trigger.focus({ preventScroll: true });
    };
  }, [image]);
  return createPortal(
    <dialog className="workflow-image-dialog" ref={dialogRef} aria-labelledby="workflow-image-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <header><h2 id="workflow-image-title">{image.title || image.alt}</h2><div>
        <button type="button" onClick={() => setActualSize(!actualSize)} aria-pressed={actualSize}>{actualSize ? "Fit image" : "Actual size"}</button>
        <button type="button" autoFocus aria-label="Close workflow screenshot" onClick={onClose}>Close</button>
      </div></header>
      <div className={`workflow-image-scroll${actualSize ? " is-actual-size" : ""}`} tabIndex={0} aria-label="Screenshot; scroll to explore at actual size">
        <img src={image.src} alt={image.alt} />
      </div>
    </dialog>, document.body,
  );
}
