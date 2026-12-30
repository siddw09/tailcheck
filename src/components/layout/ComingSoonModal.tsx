"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, Sparkles } from "lucide-react";

export interface ComingSoonFeature {
  id: string;
  label: string;
  description: string;
}

interface ComingSoonModalProps {
  feature: ComingSoonFeature | null;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

export function ComingSoonModal({ feature, onClose }: ComingSoonModalProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!feature) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [feature, onClose]);

  if (!mounted || !feature) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="coming-soon-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-surface-container-lowest border border-surface-variant shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-surface-container-low border-b border-surface-variant flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono text-[10px] font-semibold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              Coming Soon
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-md flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          <h2
            id="coming-soon-title"
            className="text-lg font-semibold tracking-tight text-on-surface"
          >
            {feature.label}
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {feature.description}
          </p>
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
