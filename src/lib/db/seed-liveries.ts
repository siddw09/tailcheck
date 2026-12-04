import { connectToDatabase } from "./mongoose";
import { LiveryAsset, type ILiveryAsset } from "./models/LiveryAsset";

export const SEED_LIVERY_ASSETS: Omit<
  ILiveryAsset,
  "createdAt" | "updatedAt"
>[] = [
  {
    modelSlug: "airbus-a350-900",
    modelName: "Airbus A350-900",
    icaoTypeCode: "A359",
    airframeShape: "wide_body",
    specSummary: "MTOW 280T / 8,300 NM RANGE / 350 PAX",
    meshUrl: "/models/a350.glb",
    modelAttribution: "amvlab (CC BY 4.0)",
    defaultLiveryId: "air-india-vista",
    liveries: [
      {
        id: "air-india-vista",
        airlineName: "Air India",
        operatorCode: "AIC",
        liveryName: "Vista Motif (2024)",
        primaryColor: "#F8FAFC",
        accentColor: "#F59E0B",
        tailColor: "#9F1239",
        engineColor: "#BE123C",
        sampleReg: "VT-JRA",
      },
      {
        id: "singapore-kris",
        airlineName: "Singapore Airlines",
        operatorCode: "SIA",
        liveryName: "SilverKris Gold",
        primaryColor: "#FFFFFF",
        accentColor: "#CA8A04",
        tailColor: "#1E3A8A",
        engineColor: "#F8FAFC",
        sampleReg: "9V-SMA",
      },
      {
        id: "emirates-classic",
        airlineName: "Emirates",
        operatorCode: "UAE",
        liveryName: "Emirates Standard",
        primaryColor: "#FFFFFF",
        accentColor: "#D97706",
        tailColor: "#DC2626",
        engineColor: "#FFFFFF",
        sampleReg: "A6-EXA",
      },
      {
        id: "qatar-oryx",
        airlineName: "Qatar Airways",
        operatorCode: "QTR",
        liveryName: "Oryx Burgundy",
        primaryColor: "#F1F5F9",
        accentColor: "#94A3B8",
        tailColor: "#6D1D3A",
        engineColor: "#6D1D3A",
        sampleReg: "A7-ALA",
      },
      {
        id: "lufthansa-crane",
        airlineName: "Lufthansa",
        operatorCode: "DLH",
        liveryName: "2018 Deep Navy",
        primaryColor: "#F8FAFC",
        accentColor: "#FACC15",
        tailColor: "#0F172A",
        engineColor: "#F8FAFC",
        sampleReg: "D-AIXA",
      },
    ],
  },
  {
    modelSlug: "airbus-a320neo",
    modelName: "Airbus A320neo",
    icaoTypeCode: "A20N",
    airframeShape: "narrow_body",
    specSummary: "MTOW 79T / 3,400 NM RANGE / 194 PAX",
    meshUrl: "/models/a320neo.glb",
    modelAttribution: "amvlab (CC BY 4.0)",
    defaultLiveryId: "indigo-six-e",
    liveries: [
      {
        id: "indigo-six-e",
        airlineName: "IndiGo",
        operatorCode: "IGO",
        liveryName: "IndiGo Royal",
        primaryColor: "#FFFFFF",
        accentColor: "#0EA5E9",
        tailColor: "#1E3A8A",
        engineColor: "#1E3A8A",
        sampleReg: "VT-IXF",
      },
      {
        id: "air-india-vista",
        airlineName: "Air India",
        operatorCode: "AIC",
        liveryName: "Vista Motif",
        primaryColor: "#F8FAFC",
        accentColor: "#F59E0B",
        tailColor: "#9F1239",
        engineColor: "#BE123C",
        sampleReg: "VT-RTJ",
      },
      {
        id: "lufthansa-crane",
        airlineName: "Lufthansa",
        operatorCode: "DLH",
        liveryName: "2018 Deep Navy",
        primaryColor: "#F8FAFC",
        accentColor: "#FACC15",
        tailColor: "#0F172A",
        engineColor: "#F8FAFC",
        sampleReg: "D-AINA",
      },
      {
        id: "british-airways-chatham",
        airlineName: "British Airways",
        operatorCode: "BAW",
        liveryName: "Chatham Dockyard",
        primaryColor: "#F8FAFC",
        accentColor: "#DC2626",
        tailColor: "#1D4ED8",
        engineColor: "#0F172A",
        sampleReg: "G-TTNA",
      },
    ],
  },
  {
    modelSlug: "boeing-777-300er",
    modelName: "Boeing 777-300ER",
    icaoTypeCode: "B77W",
    airframeShape: "wide_body",
    specSummary: "MTOW 351T / 7,370 NM RANGE / 396 PAX",
    meshUrl: "/models/b777.glb",
    modelAttribution: "Flightradar24 (GPL-2.0)",
    defaultLiveryId: "emirates-classic",
    liveries: [
      {
        id: "emirates-classic",
        airlineName: "Emirates",
        operatorCode: "UAE",
        liveryName: "Emirates Standard",
        primaryColor: "#FFFFFF",
        accentColor: "#D97706",
        tailColor: "#DC2626",
        engineColor: "#FFFFFF",
        sampleReg: "A6-EGO",
      },
      {
        id: "air-india-vista",
        airlineName: "Air India",
        operatorCode: "AIC",
        liveryName: "Maharaja Classic",
        primaryColor: "#F8FAFC",
        accentColor: "#DC2626",
        tailColor: "#B91C1C",
        engineColor: "#B91C1C",
        sampleReg: "VT-ALJ",
      },
      {
        id: "singapore-kris",
        airlineName: "Singapore Airlines",
        operatorCode: "SIA",
        liveryName: "SilverKris Gold",
        primaryColor: "#FFFFFF",
        accentColor: "#CA8A04",
        tailColor: "#1E3A8A",
        engineColor: "#F8FAFC",
        sampleReg: "9V-SNA",
      },
      {
        id: "british-airways-chatham",
        airlineName: "British Airways",
        operatorCode: "BAW",
        liveryName: "Chatham Dockyard",
        primaryColor: "#F8FAFC",
        accentColor: "#DC2626",
        tailColor: "#1D4ED8",
        engineColor: "#0F172A",
        sampleReg: "G-STBC",
      },
    ],
  },
  {
    modelSlug: "dassault-rafale",
    modelName: "Dassault Rafale",
    icaoTypeCode: "RFAL",
    airframeShape: "fighter",
    specSummary: "MTOW 24.5T / 1,998 NM RANGE / 1 CREW",
    meshUrl: "/models/rafale.glb",
    modelAttribution: "olive11000 (Community GLB)",
    defaultLiveryId: "iaf-air-superiority",
    liveries: [
      {
        id: "iaf-air-superiority",
        airlineName: "Indian Air Force",
        operatorCode: "IAF",
        liveryName: "IAF Air Superiority Grey",
        primaryColor: "#64748B",
        accentColor: "#F97316",
        tailColor: "#475569",
        engineColor: "#334155",
        sampleReg: "BS-001",
      },
      {
        id: "french-air-space-force",
        airlineName: "French Air and Space Force",
        operatorCode: "FAF",
        liveryName: "Armée de l'Air Slate",
        primaryColor: "#475569",
        accentColor: "#2563EB",
        tailColor: "#334155",
        engineColor: "#1E293B",
        sampleReg: "F-RAFA",
      },
    ],
  },
];

async function runSeed() {
  await connectToDatabase();
  const ops = SEED_LIVERY_ASSETS.map((item) => ({
    updateOne: {
      filter: { modelSlug: item.modelSlug },
      update: { $set: item },
      upsert: true,
    },
  }));
  const res = await LiveryAsset.bulkWrite(ops, { ordered: false });
  console.log(
    `Seeded livery_assets: upserted=${res.upsertedCount}, modified=${res.modifiedCount}, matched=${res.matchedCount}`
  );
  process.exit(0);
}

const isDirectExecution =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed-liveries.ts");

if (isDirectExecution) {
  runSeed().catch((err) => {
    console.error("Failed to seed livery assets:", err);
    process.exit(1);
  });
}
