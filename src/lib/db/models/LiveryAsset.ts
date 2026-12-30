import mongoose, { Schema, type Model } from "mongoose";

export type AirframeShape = "wide_body" | "narrow_body" | "fighter";

export interface ILiveryOption {
  id: string;
  airlineName: string;
  operatorCode: string;
  liveryName: string;
  primaryColor: string;
  bellyColor?: string;
  accentColor: string;
  tailColor: string;
  engineColor: string;
  sampleReg: string;
  textureUrl?: string;
  previewUrl?: string;
}

export interface ILiveryAsset {
  modelSlug: string;
  modelName: string;
  icaoTypeCode: string;
  airframeShape: AirframeShape;
  specSummary: string;
  meshUrl: string;
  modelAttribution?: string;
  defaultLiveryId: string;
  liveries: ILiveryOption[];
  createdAt?: Date;
  updatedAt?: Date;
}

const LiveryOptionSchema = new Schema<ILiveryOption>(
  {
    id: { type: String, required: true, trim: true },
    airlineName: { type: String, required: true, trim: true },
    operatorCode: { type: String, required: true, uppercase: true, trim: true },
    liveryName: { type: String, required: true, trim: true },
    primaryColor: { type: String, required: true, trim: true },
    bellyColor: { type: String, trim: true },
    accentColor: { type: String, required: true, trim: true },
    tailColor: { type: String, required: true, trim: true },
    engineColor: { type: String, required: true, trim: true },
    sampleReg: { type: String, required: true, uppercase: true, trim: true },
    textureUrl: { type: String, trim: true },
    previewUrl: { type: String, trim: true },
  },
  { _id: false }
);

const LiveryAssetSchema = new Schema<ILiveryAsset>(
  {
    modelSlug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    modelName: { type: String, required: true, trim: true },
    icaoTypeCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    airframeShape: {
      type: String,
      required: true,
      enum: ["wide_body", "narrow_body", "fighter"],
    },
    specSummary: { type: String, required: true, trim: true },
    meshUrl: { type: String, required: true, trim: true },
    modelAttribution: { type: String, trim: true },
    defaultLiveryId: { type: String, required: true, trim: true },
    liveries: { type: [LiveryOptionSchema], default: [] },
  },
  {
    timestamps: true,
    collection: "livery_assets",
  }
);

export const LiveryAsset: Model<ILiveryAsset> =
  mongoose.models.LiveryAsset ||
  mongoose.model<ILiveryAsset>("LiveryAsset", LiveryAssetSchema);
