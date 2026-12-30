import fs from "node:fs";
import path from "node:path";
import { connectToDatabase } from "@/lib/db/mongoose";
import { LiveryAsset, type ILiveryAsset } from "@/lib/db/models/LiveryAsset";
import { SEED_LIVERY_ASSETS } from "@/lib/db/seed-liveries";

export type LiveryOptionDto = ILiveryAsset["liveries"][number] & {
  customTextureUrl?: string;
  customModelUrl?: string;
};

export type LiveryAssetDto = Omit<
  ILiveryAsset,
  "createdAt" | "updatedAt" | "liveries"
> & {
  liveries: LiveryOptionDto[];
};

const PUBLIC_DIR = path.join(process.cwd(), "public");

function resolveCustomAssetUrl(
  folder: "textures" | "models",
  modelSlug: string,
  liveryId: string,
  ext: "png" | "glb"
): string | undefined {
  const safeSlug = modelSlug.replace(/[^a-z0-9-]/gi, "");
  const safeId = liveryId.replace(/[^a-z0-9-]/gi, "");
  const rel = `/${folder}/${safeSlug}-${safeId}.${ext}`;
  const full = path.join(PUBLIC_DIR, folder, `${safeSlug}-${safeId}.${ext}`);
  try {
    return fs.existsSync(full) ? rel : undefined;
  } catch {
    return undefined;
  }
}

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
    liveries: doc.liveries.map((l) => {
      const customTextureUrl =
        l.textureUrl ??
        resolveCustomAssetUrl("textures", doc.modelSlug, l.id, "png");
      const customModelUrl = resolveCustomAssetUrl(
        "models",
        doc.modelSlug,
        l.id,
        "glb"
      );
      return {
        ...l,
        ...(customTextureUrl ? { customTextureUrl } : {}),
        ...(customModelUrl ? { customModelUrl } : {}),
      };
    }),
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
