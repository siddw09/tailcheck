import { AppShell } from "@/components/layout/AppShell";
import { LandingHero } from "@/components/home/LandingHero";
import { LiveRadarWorkspace } from "@/components/radar/LiveRadarWorkspace";

export default function HomePage() {
  return (
    <AppShell>
      <LandingHero />
      <section
        id="live-radar"
        className="scroll-mt-14 border-t border-surface-variant"
      >
        <LiveRadarWorkspace />
      </section>
    </AppShell>
  );
}
