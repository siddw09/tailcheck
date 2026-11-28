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
        id: "british-airways-chatham",
        airlineName: "British Airways",
        operatorCode: "BAW",
        liveryName: "Chatham Dockyard",
        primaryColor: "#F8FAFC",
        accentColor: "#DC2626",
        tailColor: "#1D4ED8",
        engineColor: "#0F172A",
        sampleReg: "G-XWBA",
      },
      {
        id: "indigo-six-e",
        airlineName: "IndiGo",
        operatorCode: "IGO",
        liveryName: "IndiGo Royal",
        primaryColor: "#FFFFFF",
        accentColor: "#0EA5E9",
        tailColor: "#1E3A8A",
        engineColor: "#1E3A8A",
        sampleReg: "VT-IND",
      },
    ],
  },
  {
    modelSlug: "airbus-a321neo",
    modelName: "Airbus A321neo",
    icaoTypeCode: "A21N",
    airframeShape: "narrow_body",
    specSummary: "MTOW 97T / 4,000 NM RANGE / 244 PAX",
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
        sampleReg: "VT-IUA",
      },
      {
        id: "easyjet-orange",
        airlineName: "easyJet",
        operatorCode: "EZY",
        liveryName: "easyJet Vivid Orange",
        primaryColor: "#FFFFFF",
        accentColor: "#EA580C",
        tailColor: "#F97316",
        engineColor: "#EA580C",
        sampleReg: "G-UZHA",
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
        sampleReg: "D-AIEA",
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
        sampleReg: "VT-RTD",
      },
    ],
  },
  {
    modelSlug: "boeing-777-300er",
    modelName: "Boeing 777-300ER",
    icaoTypeCode: "B77W",
    airframeShape: "wide_body",
    specSummary: "MTOW 351T / 7,370 NM RANGE / 396 PAX",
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
    ],
  },
  {
    modelSlug: "dassault-rafale",
    modelName: "Dassault Rafale",
    icaoTypeCode: "RFAL",
    airframeShape: "fighter",
    specSummary: "MTOW 24.5T / 1,998 NM RANGE / 1 CREW",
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
        id: "aae-tactical",
        airlineName: "Armée de l'Air",
        operatorCode: "FAF",
        liveryName: "French Tactical Slate",
        primaryColor: "#475569",
        accentColor: "#2563EB",
        tailColor: "#334155",
        engineColor: "#1E293B",
        sampleReg: "F-RAFA",
      },
      {
        id: "qeaf-desert",
        airlineName: "Qatar Emiri Air Force",
        operatorCode: "QAF",
        liveryName: "Al Adiyat Desert Grey",
        primaryColor: "#94A3B8",
        accentColor: "#881337",
        tailColor: "#64748B",
        engineColor: "#475569",
        sampleReg: "QA-201",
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
