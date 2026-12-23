"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

/** Bottom sheet on phones, centered dialog on larger screens. */
export function Sheet({
  open,
  onClose,
  title,
  placement = "bottom",
  children
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** `top` keeps a text field clear of the on-screen keyboard. */
  placement?: "bottom" | "top";
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;

    if (open && dialog && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  // iPhones lay the keyboard over the page without resizing it, which would leave the end of the
  // panel behind the keys. Fit a panel with a text field to what is actually visible.
  useEffect(() => {
    const dialog = ref.current;
    const viewport = window.visualViewport;

    if (!open || placement !== "top" || !dialog || !viewport) {
      return;
    }

    function fit() {
      dialog!.style.maxHeight = `${Math.min(viewport!.height, window.innerHeight * 0.92)}px`;
    }

    fit();
    viewport.addEventListener("resize", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      dialog.style.maxHeight = "";
    };
  }, [open, placement]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className={placement === "top" ? "sheet sheet-top" : "sheet"}
    >
      {open ? (
        <div className="space-y-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-extrabold">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={onClose}
              className="flex size-11 items-center justify-center rounded-full bg-[var(--surface-low)]"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
