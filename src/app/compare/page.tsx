import { AppShell } from "@/components/layout/AppShell";
import { CompareWorkbench } from "@/components/catalog/CompareWorkbench";

export const dynamic = "force-dynamic";

interface ComparePageProps {
  searchParams: Promise<{ a?: string; b?: string }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const sp = await searchParams;
  const initialSlugA = sp.a?.trim().toLowerCase() || "a321neo";
  const initialSlugB = sp.b?.trim().toLowerCase() || "a350-900";

  return (
    <AppShell>
      <CompareWorkbench
        initialSlugA={initialSlugA}
        initialSlugB={initialSlugB}
      />
    </AppShell>
  );
}
