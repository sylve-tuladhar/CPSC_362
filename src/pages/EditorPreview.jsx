
import { useEffect, useRef, useState } from "react";
import Editor from "./Editor";
import "./EditorPreview.css";

const devices = [
  { name: "Desktop", width: "100%" },
  { name: "Tablet", width: "768px" },
  { name: "Mobile", width: "390px" },
];

function DeviceIcon({ device }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {device === "Desktop" && (
        <>
          <rect x="3" y="3" width="18" height="13" rx="2" />
          <path d="M12 16v5M8 21h8" />
        </>
      )}

      {device === "Tablet" && (
        <>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <path d="M11 19h2" />
        </>
      )}

      {device === "Mobile" && (
        <>
          <rect x="7" y="2" width="10" height="20" rx="2" />
          <path d="M11 19h2" />
        </>
      )}
    </svg>
  );
}

function collectStyles() {
  return Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules)
          .map((rule) => rule.cssText)
          .join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");
}

function createPreviewDocument(canvas) {
  const clone = canvas.cloneNode(true);

  // Remove editor-only controls.
  clone
    .querySelectorAll(
      "button, .preview-caption, input, textarea, select"
    )
    .forEach((element) => {
      if (element.classList.contains("preview-contact")) {
        const replacement = document.createElement("span");

        replacement.className = element.className;
        replacement.textContent = element.textContent;

        element.replaceWith(replacement);
      } else {
        element.remove();
      }
    });

  const styles = collectStyles();

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />

        <style>
          ${styles.replace(/<\/style/gi, "<\\/style")}

          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            min-width: 0 !important;
            min-height: 100vh;
            background: #ffffff;
            overflow-x: hidden;
          }

          * {
            box-sizing: border-box;
          }

          body > .portfolio-preview,
          body > .minimal-site-canvas,
          body > .zine-site-canvas,
          body > .showcase-site-canvas {
            width: 100% !important;
            max-width: none !important;
            min-height: 100vh !important;
            height: auto !important;
            margin: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            overflow: hidden;
          }

          .preview-content {
            min-width: 0;
          }

          .preview-content h2 {
            overflow-wrap: anywhere;
          }

          .preview-contact {
            display: inline-block;
            width: fit-content;
          }

          .preview-projects {
            flex-shrink: 0;
          }

          @media (max-width: 600px) {
            body > .portfolio-preview {
              display: flex !important;
              flex-direction: column !important;
            }

            .portfolio-preview .preview-content {
              position: relative !important;
              inset: auto !important;
              width: 100% !important;
              max-width: none !important;
              padding: 36px 24px !important;
            }

            .portfolio-preview .preview-content h2 {
              font-size: clamp(32px, 10vw, 52px) !important;
              line-height: 1.05 !important;
            }

            .portfolio-preview .preview-projects {
              position: relative !important;
              inset: auto !important;
              width: auto !important;
              height: auto !important;
              margin: 16px 24px 32px !important;
              display: grid !important;
              grid-template-columns: 1fr !important;
              gap: 12px !important;
            }

            .portfolio-preview .preview-project {
              min-height: 160px;
            }

            .portfolio-preview .preview-topline {
              padding: 20px 24px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            * {
              animation: none !important;
              transition: none !important;
            }
          }
        </style>
      </head>

      <body>
        ${clone.outerHTML}
      </body>
    </html>
  `;
}

function EditorPreview() {
  const editorRef = useRef(null);
  const previewRef = useRef(null);
  const launchButtonRef = useRef(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [device, setDevice] = useState("Desktop");
  const [fullscreen, setFullscreen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState("");
  const [error, setError] = useState("");

  function openPreview() {
    const canvas = editorRef.current?.querySelector(
      ".minimal-site-canvas, .zine-site-canvas, .showcase-site-canvas, .portfolio-preview"
    );

    if (!canvas) {
      setError("The portfolio preview could not be found.");
      return;
    }

    setPreviewDocument(createPreviewDocument(canvas));
    setDevice("Desktop");
    setFullscreen(false);
    setError("");
    setPreviewOpen(true);
  }

  function closePreview() {
    setFullscreen(false);
    setPreviewOpen(false);

    requestAnimationFrame(() => {
      launchButtonRef.current?.focus();
    });
  }

  useEffect(() => {
    if (!previewOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    previewRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (fullscreen) {
          setFullscreen(false);
        } else {
          closePreview();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewOpen, fullscreen]);

  const selectedDevice = devices.find(
    (item) => item.name === device
  );

  return (
    <div className="editor-preview-wrapper">
      <div
        ref={editorRef}
        hidden={previewOpen}
      >
        <div className="editor-preview-launchbar">
          <div>
            <span className="editor-preview-status-dot" />
            <span>Portfolio workspace</span>
          </div>

          <button
            ref={launchButtonRef}
            className="editor-preview-launch"
            type="button"
            onClick={openPreview}
          >
            <DeviceIcon device="Desktop" />
            Preview website
            <span aria-hidden="true">↗</span>
          </button>
        </div>

        {error && (
          <p
            className="editor-preview-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <Editor />
      </div>

      {previewOpen && (
        <section
          ref={previewRef}
          tabIndex={-1}
          className={`editor-preview-overlay ${
            fullscreen ? "is-fullscreen" : ""
          }`}
          aria-label="Portfolio website preview"
        >
          {!fullscreen && (
            <header className="editor-preview-toolbar">
              <div className="editor-preview-toolbar-left">
                <button
                  type="button"
                  className="editor-preview-back"
                  onClick={closePreview}
                >
                  ← Back to editor
                </button>

                <div className="editor-preview-toolbar-title">
                  <strong>Website preview</strong>
                  <span>Preview your customized portfolio</span>
                </div>
              </div>

              <div
                className="editor-preview-devices"
                role="group"
                aria-label="Preview screen size"
              >
                {devices.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    title={item.name}
                    aria-label={`${item.name} preview`}
                    aria-pressed={device === item.name}
                    className={
                      device === item.name
                        ? "is-active"
                        : ""
                    }
                    onClick={() => setDevice(item.name)}
                  >
                    <DeviceIcon device={item.name} />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="editor-preview-fullscreen"
                onClick={() => setFullscreen(true)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6" />
                </svg>

                Full screen
              </button>
            </header>
          )}

          <div className="editor-preview-stage">
            <div
              className="editor-preview-frame"
              style={{
                width: fullscreen
                  ? "100%"
                  : selectedDevice.width,
              }}
            >
              {!fullscreen && (
                <div className="editor-preview-browser">
                  <div className="editor-preview-browser-dots">
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="editor-preview-address">
                    Your portfolio · Preview
                  </div>

                  <span className="editor-preview-size">
                    {device}
                  </span>
                </div>
              )}

              <iframe
                title="Your customized portfolio"
                srcDoc={previewDocument}
                sandbox=""
                className="editor-preview-iframe"
              />
            </div>
          </div>

          {fullscreen && (
            <button
              type="button"
              className="editor-preview-exit"
              onClick={() => setFullscreen(false)}
            >
              ↙ Exit full screen
            </button>
          )}

          {!fullscreen && (
            <footer className="editor-preview-footer">
              <span>
                Preview mode · Your website is not published.
              </span>

              <button
                type="button"
                onClick={closePreview}
              >
                Continue editing →
              </button>
            </footer>
          )}
        </section>
      )}
    </div>
  );
}

export default EditorPreview;
