"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { LiveryAssetDto } from "@/lib/aviation/livery-service";

export type ViewerCategoryKey =
  | "fighter"
  | "narrow_body"
  | "wide_body"
  | "private_jet"
  | "cargo"
  | "training"
  | "helicopter";

const CATEGORY_GROUPS: Array<{ key: ViewerCategoryKey; label: string }> = [
  { key: "fighter", label: "Fighter Jets" },
  { key: "narrow_body", label: "Narrow-Body" },
  { key: "wide_body", label: "Wide-Body" },
  { key: "private_jet", label: "Private Jets" },
  { key: "cargo", label: "Cargo" },
  { key: "training", label: "Training Planes" },
  { key: "helicopter", label: "Helicopters" },
];

function getAssetCategory(asset: LiveryAssetDto): ViewerCategoryKey {
  return asset.airframeShape;
}

interface ModelSelectorDropdownProps {
  assets: LiveryAssetDto[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
}

export function ModelSelectorDropdown({
  assets,
  selectedSlug,
  onSelect,
}: ModelSelectorDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedAsset =
    assets.find((a) => a.modelSlug === selectedSlug) ?? assets[0] ?? null;

  const grouped = useMemo(() => {
    const map = new Map<ViewerCategoryKey, LiveryAssetDto[]>();
    for (const group of CATEGORY_GROUPS) {
      map.set(group.key, []);
    }
    for (const asset of assets) {
      const key = getAssetCategory(asset);
      const list = map.get(key) ?? [];
      list.push(asset);
      map.set(key, list);
    }
    return CATEGORY_GROUPS.map((group) => ({
      ...group,
      items: map.get(group.key) ?? [],
    }));
  }, [assets]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Select 3D aircraft model"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 text-sm font-semibold text-on-surface cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg py-0.5 pr-1"
      >
        <span>{selectedAsset?.modelName ?? "Airbus A350-900"}</span>
        <span className="font-mono text-[11px] font-medium px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant border border-surface-variant">
          {selectedAsset?.icaoTypeCode ?? "A359"}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-on-surface-variant transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="3D aircraft models grouped by category"
          className="absolute left-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] max-h-96 overflow-y-auto rounded-xl bg-surface-container-lowest border border-surface-variant shadow-xl py-2 z-50"
        >
          {grouped.map((group) => {
            if (group.items.length === 0) {
              return (
                <div key={group.key} className="px-3 py-1.5">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-outline mb-0.5">
                    {group.label}
                  </div>
                  <div className="text-[11px] text-outline italic px-2 py-0.5">
                    Coming soon
                  </div>
                </div>
              );
            }

            return (
              <div key={group.key} className="px-2 py-1">
                <div className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  {group.label}
                </div>
                <div className="flex flex-col gap-0.5">
                  {group.items.map((asset) => {
                    const isSelected =
                      asset.modelSlug === (selectedAsset?.modelSlug ?? "");
                    return (
                      <button
                        key={asset.modelSlug}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onSelect(asset.modelSlug);
                          setOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors ${
                          isSelected
                            ? "bg-primary-fixed/40 text-primary font-semibold"
                            : "text-on-surface hover:bg-surface-container"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          {isSelected ? (
                            <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                          ) : (
                            <span className="w-3.5 shrink-0" />
                          )}
                          <span className="truncate">{asset.modelName}</span>
                        </span>
                        <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant shrink-0">
                          {asset.icaoTypeCode}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
