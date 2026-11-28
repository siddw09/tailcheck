import type { AircraftDto } from "@/lib/aviation/lookup-service";

interface SpecStripProps {
  aircraft: AircraftDto;
  sourceLabel: string;
}

export function SpecStrip({ aircraft, sourceLabel }: SpecStripProps) {
  const specs = [
    {
      label: "ICAO Type Code",
      value: aircraft.icaoTypeCode ?? "—",
    },
    {
      label: "Mode-S Hex",
      value: aircraft.icaoHex ?? "—",
    },
    {
      label: "Operator Code",
      value: aircraft.operatorCode ?? "—",
    },
    {
      label: "Registry Source",
      value: sourceLabel.toUpperCase(),
    },
  ];

  return (
    <section className="lg:col-span-12 rounded-xl bg-surface-container-lowest border border-surface-variant overflow-hidden">
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-surface-variant">
        {specs.map((spec) => (
          <div key={spec.label} className="p-4 space-y-1">
            <div className="font-sans text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              {spec.label}
            </div>
            <div className="font-mono text-base font-medium text-on-surface uppercase tabular-nums">
              {spec.value}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
