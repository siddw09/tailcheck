import { AppShell } from "@/components/layout/AppShell";
import { LiveRadarWorkspace } from "@/components/radar/LiveRadarWorkspace";

export default function HomePage() {
  return (
    <AppShell>
      <LiveRadarWorkspace />
    </AppShell>
  );
}
