import React, { useEffect, useRef, useState } from "react";
import { emailSetUp } from "../../data/content";
import { FieldError, StatusMessage } from "./Messages";

function postToFormSubmit(fields: Record<string, string>): Promise<void> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.name = "chat-submit-frame";
    frame.hidden = true;
    const form = document.createElement("form");
    form.method = "POST";
    form.action = emailSetUp.formSubmitEmail;
    form.target = frame.name;
    for (const [k, v] of Object.entries(fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = k;
      input.value = v;
      form.appendChild(input);
    }
    const cleanup = () => {
      clearTimeout(timer);
      frame.remove();
      form.remove();
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("timeout"));
    }, 20000);
    document.body.append(frame, form);
    // Attach after the iframe's initial blank load, so only the response to the POST counts.
    setTimeout(() => {
      frame.addEventListener("load", () => {
        cleanup();
        resolve();
      });
      form.submit();
    }, 0);
  });
}

export default function SupportChat() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fabRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  const [errors, setErrors] = useState<{ name?: string; email?: string; msg?: string }>({});

  // Inert the rest of the page when dialog open
  useEffect(() => {
    const root = document.querySelector("main") || document.body;
    if (!root) return;
    if (open) {
      root.setAttribute("inert", "");
      root.setAttribute("aria-hidden", "true");
    } else {
      root.removeAttribute("inert");
      root.removeAttribute("aria-hidden");
    }
    return () => {
      root.removeAttribute("inert");
      root.removeAttribute("aria-hidden");
    };
  }, [open]);

  // Focus trap
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current!;
    const focusable = () => getFocusable(dialog);

    // focus first field
    const first = focusable()[0];
    first?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        fabRef.current?.focus();
      } else if (e.key === "Tab") {
        const els = focusable();
        if (!els.length) return;
        const firstEl = els[0];
        const lastEl = els[els.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function getFocusable(root: HTMLElement | null) {
    if (!root) return [] as HTMLElement[];
    const sel =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input, select, textarea, [role="checkbox"]';
    return Array.from(root.querySelectorAll<HTMLElement>(sel)).filter(
      (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true"
    );
  }

  function validate() {
    const errs: typeof errors = {};
    if (!name.trim()) errs.name = "Please enter your name.";
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email.";
    if (!msg.trim()) errs.msg = "Please add a brief message.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("");
    setStatusIsError(false);
    if (!validate()) {
      // focus the first invalid field
      const fields = [
        { id: "chat-name", ok: !errors.name },
        { id: "chat-email", ok: !errors.email },
        { id: "chat-msg", ok: !errors.msg },
      ];
      const firstInvalid = fields.find((f) => !f.ok);
      if (firstInvalid) document.getElementById(firstInvalid.id)?.focus();
      return;
    }
    try {
      setSubmitting(true);
      // Same FormSubmit endpoint and fields as the contact form, posted as a normal form
      // into a hidden iframe so the page doesn't navigate away.
      await postToFormSubmit({
        name,
        email,
        message: msg,
        _subject: "Website chat message",
        _cc: emailSetUp.ccLinks,
        _template: "table",
        _next: emailSetUp.redirectLink,
      });
      setStatus("Thanks! We’ll get back to you shortly.");
      setName("");
      setEmail("");
      setMsg("");
    } catch {
      setStatus("Something went wrong. Please try again.");
      setStatusIsError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Floating Action Button */}
      <button
        ref={fabRef}
        type="button"
        aria-haspopup="dialog"
        aria-controls="support-chat-dialog"
        aria-expanded={open}
        className="fixed bottom-6 right-6 z-50 rounded-full px-4 py-3 text-on-primary bg-primary border-2 border-warm-ivory shadow hover:bg-primary-hover"
        onClick={() => setOpen(true)}
      >
        Chat
      </button>

      {/* Modal overlay + dialog */}
      {open && (
        <div
          aria-hidden="false"
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim"
          onMouseDown={(e) => {
            // click outside closes
            if (e.target === e.currentTarget) {
              setOpen(false);
              fabRef.current?.focus();
            }
          }}
        >
          <div
            ref={dialogRef}
            id="support-chat-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-title"
            aria-describedby="chat-description chat-status"
            className="w-full max-w-md rounded-xl bg-card p-4 shadow-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="chat-title" className="text-lg font-semibold">
                  Contact Support
                </h2>
                <p id="chat-description" className="text-sm text-text-muted">
                  Send us a note and we’ll reply by email. Please don’t include medical details.
                </p>
              </div>
              <button
                type="button"
                className="rounded-md border-2 border-primary px-2 py-1 text-primary hover:bg-surface-alt"
                onClick={() => {
                  setOpen(false);
                  fabRef.current?.focus();
                }}
              >
                Close
              </button>
            </div>

            {/* Live status region linked via aria-describedby */}
            <div
              id="chat-status"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="mt-2 min-h-[1.25rem] text-sm"
            >
              {status && <StatusMessage isError={statusIsError}>{status}</StatusMessage>}
            </div>

            <form className="mt-3 space-y-3" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="chat-name" className="block text-sm font-medium">
                  Name
                </label>
                <input
                  id="chat-name"
                  name="name"
                  type="text"
                  className="mt-1 w-full rounded-md border border-input-border bg-white px-3 py-2 text-text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "chat-name-error" : undefined}
                />
                {errors.name && (
                  <FieldError id="chat-name-error">{errors.name}</FieldError>
                )}
              </div>

              <div>
                <label htmlFor="chat-email" className="block text-sm font-medium">
                  Email
                </label>
                <input
                  id="chat-email"
                  name="email"
                  type="email"
                  className="mt-1 w-full rounded-md border border-input-border bg-white px-3 py-2 text-text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "chat-email-error" : undefined}
                />
                {errors.email && (
                  <FieldError id="chat-email-error">{errors.email}</FieldError>
                )}
              </div>

              <div>
                <label htmlFor="chat-msg" className="block text-sm font-medium">
                  Message
                </label>
                <textarea
                  id="chat-msg"
                  name="message"
                  rows={4}
                  className="mt-1 w-full rounded-md border border-input-border bg-white px-3 py-2 text-text"
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  aria-invalid={!!errors.msg}
                  aria-describedby={errors.msg ? "chat-msg-error" : undefined}
                />
                {errors.msg && (
                  <FieldError id="chat-msg-error">{errors.msg}</FieldError>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  className="rounded-md border-2 border-primary px-3 py-2 text-primary hover:bg-surface-alt"
                  onClick={() => {
                    setOpen(false);
                    fabRef.current?.focus();
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-primary px-3 py-2 text-on-primary hover:bg-primary-hover disabled:opacity-60"
                >
                  {submitting ? "Sending…" : "Send"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
