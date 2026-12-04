import { connectToDatabase } from "@/lib/db/mongoose";
import { LiveryAsset, type ILiveryAsset } from "@/lib/db/models/LiveryAsset";
import { SEED_LIVERY_ASSETS } from "@/lib/db/seed-liveries";

export type LiveryAssetDto = Omit<ILiveryAsset, "createdAt" | "updatedAt">;

let dbUnavailableUntil = 0;

function toDto(doc: ILiveryAsset): LiveryAssetDto {
  return {
    modelSlug: doc.modelSlug,
    modelName: doc.modelName,
    icaoTypeCode: doc.icaoTypeCode,
    airframeShape: doc.airframeShape,
    specSummary: doc.specSummary,
    meshUrl: doc.meshUrl || "/models/a350.glb",
    ...(doc.modelAttribution
      ? { modelAttribution: doc.modelAttribution }
      : {}),
    defaultLiveryId: doc.defaultLiveryId,
    liveries: doc.liveries.map((l) => ({ ...l })),
  };
}

export async function listLiveryAssets(): Promise<LiveryAssetDto[]> {
  if (process.env.MONGODB_URI && Date.now() > dbUnavailableUntil) {
    try {
      await Promise.race([
        connectToDatabase(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Livery DB timeout")), 800)
        ),
      ]);
      const docs = await LiveryAsset.find({})
        .sort({ modelName: 1 })
        .lean<ILiveryAsset[]>();
      if (docs.length > 0) {
        return docs.map(toDto);
      }
    } catch {
      dbUnavailableUntil = Date.now() + 60_000;
    }
  }
  return SEED_LIVERY_ASSETS.map(toDto);
}

export async function getLiveryAssetBySlug(
  modelSlug: string
): Promise<LiveryAssetDto | null> {
  const norm = modelSlug.trim().toLowerCase();
  const all = await listLiveryAssets();
  return all.find((item) => item.modelSlug === norm) ?? null;
}
