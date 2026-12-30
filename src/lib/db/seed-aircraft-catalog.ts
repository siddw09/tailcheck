import { connectToDatabase } from "./mongoose";
import { AircraftModel, type IAircraftModel } from "./models/AircraftModel";
import rawCatalog from "./generated-aircraft-catalog.json";

export const SEED_AIRCRAFT_MODELS = rawCatalog as Omit<
  IAircraftModel,
  "createdAt" | "updatedAt"
>[];

async function runSeed() {
  await connectToDatabase();
  const ops = SEED_AIRCRAFT_MODELS.map((item) => ({
    updateOne: {
      filter: { slug: item.slug },
      update: { $set: item },
      upsert: true,
    },
  }));
  const res = await AircraftModel.bulkWrite(ops, { ordered: false });
  console.log(
    `Seeded aircraft_models (${SEED_AIRCRAFT_MODELS.length}): upserted=${res.upsertedCount}, modified=${res.modifiedCount}, matched=${res.matchedCount}`
  );
  process.exit(0);
}

const isDirectExecution =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed-aircraft-catalog.ts");

if (isDirectExecution) {
  runSeed().catch((err) => {
    console.error("Failed to seed aircraft catalog:", err);
    process.exit(1);
  });
}
